import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  createBookingRecord,
  findOverlappingBooking,
  getBookingLifecycleStatus,
  loadBookings,
  resetDemoBookings,
  saveBookings,
} from '../utils/bookingStorage.js';
import { getLocationById } from '../data/parkingLocations.js';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState(() => loadBookings());

  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  // Keep multiple browser tabs synchronized via storage event
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'parkeasy_bookings_v1') {
        setBookings(loadBookings());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const createBooking = useCallback(
    ({ locationId, slotId, vehicleType, vehicleNumber, date, entryTime, exitTime }) => {
      const location = getLocationById(locationId);
      if (!location) {
        return { ok: false, error: 'Selected parking location was not found.' };
      }

      const slot = location.slots.find((s) => s.id === slotId);
      if (!slot) {
        return { ok: false, error: 'Selected parking slot does not exist.' };
      }

      if (!slot.vehicleTypes.includes(vehicleType)) {
        return {
          ok: false,
          error: `Slot ${slot.label} does not support ${vehicleType}. Please choose a compatible bay.`,
        };
      }

      // Re-verify against latest state to strictly prevent overlapping bookings
      const latestBookings = loadBookings();
      const conflict = findOverlappingBooking(latestBookings, {
        locationId,
        slotId,
        date,
        entryTime,
        exitTime,
      });

      if (conflict) {
        return {
          ok: false,
          error: `Slot ${slot.label} is already reserved from ${conflict.entryTime} to ${conflict.exitTime} on ${conflict.date} (ID: ${conflict.id}).`,
        };
      }

      const record = createBookingRecord({
        location,
        slot,
        vehicleType,
        vehicleNumber,
        date,
        entryTime,
        exitTime,
        existingBookings: latestBookings,
      });

      const updated = [record, ...latestBookings];
      saveBookings(updated);
      setBookings(updated);

      return { ok: true, booking: record };
    },
    []
  );

  const cancelBooking = useCallback((bookingId) => {
    let cancelledRecord = null;
    setBookings((prev) => {
      const next = prev.map((b) => {
        if (b.id === bookingId && b.status === 'confirmed') {
          cancelledRecord = {
            ...b,
            status: 'cancelled',
            cancelledAt: new Date().toISOString(),
          };
          return cancelledRecord;
        }
        return b;
      });
      saveBookings(next);
      return next;
    });
    return cancelledRecord;
  }, []);

  const resetAllDemoData = useCallback(() => {
    const seeds = resetDemoBookings();
    setBookings(seeds);
    return seeds;
  }, []);

  const stats = useMemo(() => {
    const nowMs = Date.now();
    let upcoming = 0;
    let completed = 0;
    let cancelled = 0;
    for (const b of bookings) {
      const lifecycle = getBookingLifecycleStatus(b, nowMs);
      if (lifecycle === 'upcoming') upcoming += 1;
      else if (lifecycle === 'completed') completed += 1;
      else cancelled += 1;
    }
    return {
      total: bookings.length,
      upcoming,
      completed,
      cancelled,
    };
  }, [bookings]);

  const value = useMemo(
    () => ({
      bookings,
      stats,
      createBooking,
      cancelBooking,
      resetAllDemoData,
    }),
    [bookings, stats, createBooking, cancelBooking, resetAllDemoData]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBookings() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return ctx;
}
