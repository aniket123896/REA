import {
  addDaysStr,
  calculateHours,
  calculateTotalPrice,
  getDefaultBookingWindow,
  getTodayStr,
  intervalsOverlap,
  toTimestamp,
} from './pricing.js';

export const BOOKINGS_STORAGE_KEY = 'parkeasy_bookings_v1';

function createSeedBookings() {
  const today = getTodayStr();
  const tomorrow = addDaysStr(today, 1);
  const yesterday = addDaysStr(today, -1);

  return [
    {
      id: 'PE-2026-DEMO01',
      locationId: 'fc-road',
      locationName: 'FC Road Plaza Parking',
      locationArea: 'FC Road',
      locationAddress: 'Fergusson College Road, Near Goodluck Chowk, Deccan Gymkhana, Pune 411004',
      slotId: 'A2',
      slotLabel: 'A2',
      vehicleType: 'Car',
      vehicleNumber: 'MH 12 PK 4021',
      date: tomorrow,
      entryTime: '11:00',
      exitTime: '14:00',
      hours: 3,
      hourlyRate: 40,
      totalPrice: 120,
      status: 'confirmed',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      isDemoSeed: true,
    },
    {
      id: 'PE-2026-DEMO02',
      locationId: 'hinjawadi',
      locationName: 'Hinjawadi Tech Park Deck',
      locationArea: 'Hinjawadi',
      locationAddress: 'Phase 1, Rajiv Gandhi Infotech Park, Hinjawadi, Pune 411057',
      slotId: 'P1-E1',
      slotLabel: 'P1-E1',
      vehicleType: 'EV',
      vehicleNumber: 'MH 14 EV 8890',
      date: yesterday,
      entryTime: '09:30',
      exitTime: '13:30',
      hours: 4,
      hourlyRate: 45,
      totalPrice: 180,
      status: 'confirmed',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
      isDemoSeed: true,
    },
  ];
}

export function loadBookings() {
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) {
      const seeds = createSeedBookings();
      window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeds = createSeedBookings();
      window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(seeds));
      return seeds;
    }
    return parsed;
  } catch {
    return createSeedBookings();
  }
}

export function saveBookings(bookings) {
  try {
    window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Gracefully handle quota errors in constrained browsers
  }
}

export function resetDemoBookings() {
  const seeds = createSeedBookings();
  saveBookings(seeds);
  return seeds;
}

export function generateBookingId(existingBookings = []) {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const existingIds = new Set(existingBookings.map((b) => b.id));

  for (let attempt = 0; attempt < 25; attempt += 1) {
    let suffix = '';
    for (let i = 0; i < 6; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    const candidate = `PE-${year}-${suffix}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `PE-${year}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

/**
 * Classifies a booking into:
 * - 'cancelled': cancelled by user
 * - 'upcoming': confirmed and exit time is still in the future
 * - 'completed': confirmed and exit time has passed
 */
export function getBookingLifecycleStatus(booking, nowMs = Date.now()) {
  if (booking.status === 'cancelled') return 'cancelled';
  const exitTs = toTimestamp(booking.date, booking.exitTime);
  if (!Number.isNaN(exitTs) && exitTs <= nowMs) {
    return 'completed';
  }
  return 'upcoming';
}

export function findOverlappingBooking(bookings, { locationId, slotId, date, entryTime, exitTime, excludeId }) {
  const reqStart = toTimestamp(date, entryTime);
  const reqEnd = toTimestamp(date, exitTime);
  if (Number.isNaN(reqStart) || Number.isNaN(reqEnd) || reqEnd <= reqStart) {
    return null;
  }

  return (
    bookings.find((b) => {
      if (b.status !== 'confirmed') return false;
      if (excludeId && b.id === excludeId) return false;
      if (b.locationId !== locationId || b.slotId !== slotId) return false;
      const bStart = toTimestamp(b.date, b.entryTime);
      const bEnd = toTimestamp(b.date, b.exitTime);
      if (Number.isNaN(bStart) || Number.isNaN(bEnd)) return false;
      return intervalsOverlap(reqStart, reqEnd, bStart, bEnd);
    }) || null
  );
}

/**
 * Returns slot availability details for a location & requested time window.
 * If date/entry/exit is invalid or omitted, uses the default upcoming window.
 */
export function getLocationAvailability(location, bookings, options = {}) {
  const defaults = getDefaultBookingWindow();
  const date = options.date || defaults.date;
  const entryTime = options.entryTime || defaults.entryTime;
  const exitTime = options.exitTime || defaults.exitTime;
  const vehicleType = options.vehicleType && options.vehicleType !== 'All' ? options.vehicleType : null;

  const validWindow =
    !Number.isNaN(toTimestamp(date, entryTime)) &&
    !Number.isNaN(toTimestamp(date, exitTime)) &&
    toTimestamp(date, exitTime) > toTimestamp(date, entryTime);

  const compatibleSlots = vehicleType
    ? location.slots.filter((s) => s.vehicleTypes.includes(vehicleType))
    : location.slots;

  const slotsWithStatus = location.slots.map((slot) => {
    const compatible = !vehicleType || slot.vehicleTypes.includes(vehicleType);
    const conflict = validWindow
      ? findOverlappingBooking(bookings, {
          locationId: location.id,
          slotId: slot.id,
          date,
          entryTime,
          exitTime,
        })
      : null;

    return {
      ...slot,
      compatible,
      conflict,
      available: compatible && !conflict,
    };
  });

  const availableCount = slotsWithStatus.filter((s) => s.available).length;
  const totalCompatible = compatibleSlots.length;
  const bookedCount = slotsWithStatus.filter((s) => s.compatible && s.conflict).length;

  return {
    date,
    entryTime,
    exitTime,
    validWindow,
    totalSlots: location.slots.length,
    totalCompatible,
    bookedCount,
    availableCount,
    slots: slotsWithStatus,
  };
}

export function createBookingRecord({ location, slot, vehicleType, vehicleNumber, date, entryTime, exitTime, existingBookings }) {
  const hours = calculateHours(date, entryTime, exitTime);
  const hourlyRate = location.rates[vehicleType] ?? location.hourlyRate;
  const totalPrice = calculateTotalPrice(hours, hourlyRate);

  return {
    id: generateBookingId(existingBookings),
    locationId: location.id,
    locationName: location.name,
    locationArea: location.area,
    locationAddress: location.address,
    slotId: slot.id,
    slotLabel: slot.label,
    vehicleType,
    vehicleNumber: (vehicleNumber || '').trim().toUpperCase(),
    date,
    entryTime,
    exitTime,
    hours,
    hourlyRate,
    totalPrice,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
}
