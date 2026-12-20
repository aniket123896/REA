import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bike,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Shield,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import {
  PARKING_LOCATIONS,
  VEHICLE_TYPES,
  getHourlyRate,
  getLocationById,
} from '../data/parkingLocations.js';
import { useBookings } from '../context/BookingContext.jsx';
import { getLocationAvailability } from '../utils/bookingStorage.js';
import {
  calculateHours,
  calculateTotalPrice,
  formatCurrency,
  formatDisplayDate,
  formatDuration,
  formatTime12h,
  generateTimeOptions,
  getDefaultBookingWindow,
  getTodayStr,
  toTimestamp,
} from '../utils/pricing.js';
import SlotPicker from '../components/SlotPicker.jsx';

const TIME_OPTIONS = generateTimeOptions(30);

function VehicleIcon({ type }) {
  if (type === 'Bike') return <Bike size={18} />;
  if (type === 'EV') return <Zap size={18} />;
  if (type === 'SUV') return <Truck size={18} />;
  return <Car size={18} />;
}

export default function BookingPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { bookings, createBooking } = useBookings();
  const defaults = useMemo(() => getDefaultBookingWindow(), []);

  const initialLocationId = useMemo(() => {
    if (id && getLocationById(id)) return id;
    const qp = searchParams.get('location');
    if (qp && getLocationById(qp)) return qp;
    return PARKING_LOCATIONS[0].id;
  }, [id, searchParams]);

  const [locationId, setLocationId] = useState(initialLocationId);
  const location = useMemo(() => getLocationById(locationId) || PARKING_LOCATIONS[0], [locationId]);

  const initialVehicle = useMemo(() => {
    const qp = searchParams.get('vehicle');
    if (qp && location.vehicleTypes.includes(qp)) return qp;
    return location.vehicleTypes[0];
  }, [searchParams, location]);

  const [vehicleType, setVehicleType] = useState(initialVehicle);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [date, setDate] = useState(searchParams.get('date') || defaults.date);
  const [entryTime, setEntryTime] = useState(searchParams.get('entry') || defaults.entryTime);
  const [exitTime, setExitTime] = useState(searchParams.get('exit') || defaults.exitTime);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  // Keep state aligned when navigating between /parking/:id routes
  useEffect(() => {
    if (id && getLocationById(id) && id !== locationId) {
      setLocationId(id);
      setSelectedSlotId('');
      setSubmitError('');
    }
  }, [id, locationId]);

  // Ensure vehicleType stays supported if user changes location
  useEffect(() => {
    if (!location.vehicleTypes.includes(vehicleType)) {
      setVehicleType(location.vehicleTypes[0]);
      setSelectedSlotId('');
    }
  }, [location, vehicleType]);

  const availability = useMemo(
    () =>
      getLocationAvailability(location, bookings, {
        date,
        entryTime,
        exitTime,
        vehicleType,
      }),
    [location, bookings, date, entryTime, exitTime, vehicleType]
  );

  // Clear selected slot if it becomes unavailable (overlap or incompatible)
  useEffect(() => {
    if (!selectedSlotId) return;
    const match = availability.slots.find((s) => s.id === selectedSlotId);
    if (!match || !match.available) {
      setSelectedSlotId('');
    }
  }, [availability, selectedSlotId]);

  const hours = useMemo(() => calculateHours(date, entryTime, exitTime), [date, entryTime, exitTime]);
  const hourlyRate = useMemo(() => getHourlyRate(location, vehicleType), [location, vehicleType]);
  const totalPrice = useMemo(() => calculateTotalPrice(hours, hourlyRate), [hours, hourlyRate]);

  const selectedSlot = useMemo(
    () => availability.slots.find((s) => s.id === selectedSlotId) || null,
    [availability.slots, selectedSlotId]
  );

  const validate = () => {
    const nextErrors = {};
    const today = getTodayStr();
    const nowMs = Date.now();
    const entryTs = toTimestamp(date, entryTime);
    const exitTs = toTimestamp(date, exitTime);

    if (!locationId) {
      nextErrors.locationId = 'Please choose a parking location.';
    }

    if (!vehicleType || !location.vehicleTypes.includes(vehicleType)) {
      nextErrors.vehicleType = 'Please select a supported vehicle type.';
    }

    if (!date) {
      nextErrors.date = 'Please select a parking date.';
    } else if (date < today) {
      nextErrors.date = 'Parking date cannot be in the past.';
    }

    if (!entryTime) {
      nextErrors.entryTime = 'Select an entry time.';
    }

    if (!exitTime) {
      nextErrors.exitTime = 'Select an exit time.';
    } else if (!Number.isNaN(entryTs) && !Number.isNaN(exitTs) && exitTs <= entryTs) {
      nextErrors.exitTime = 'Exit time must be after entry time.';
    } else if (hours > 0 && hours < 0.5) {
      nextErrors.exitTime = 'Minimum booking duration is 30 minutes.';
    } else if (hours > 24) {
      nextErrors.exitTime = 'Maximum demo booking duration is 24 hours.';
    }

    if (date === today && !Number.isNaN(entryTs) && entryTs < nowMs - 5 * 60 * 1000) {
      nextErrors.entryTime = 'Entry time for today cannot be in the past.';
    }

    if (!selectedSlotId) {
      nextErrors.slot = 'Please select an available parking slot from the bay map.';
    } else if (selectedSlot && !selectedSlot.available) {
      nextErrors.slot = 'This slot is no longer available for the selected time window.';
    }

    if (vehicleNumber.trim()) {
      const normalized = vehicleNumber.trim().toUpperCase().replace(/\s+/g, '');
      if (normalized.length < 4 || !/^[A-Z0-9-]+$/.test(normalized)) {
        nextErrors.vehicleNumber = 'Enter a valid registration number (e.g., MH 12 AB 1234).';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    const result = createBooking({
      locationId: location.id,
      slotId: selectedSlotId,
      vehicleType,
      vehicleNumber,
      date,
      entryTime,
      exitTime,
    });

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    navigate(`/confirmation/${result.booking.id}`);
  };

  const handleLocationChange = (nextId) => {
    setLocationId(nextId);
    setSelectedSlotId('');
    setErrors({});
    setSubmitError('');
  };

  const handleVehicleChange = (nextType) => {
    setVehicleType(nextType);
    setSelectedSlotId('');
    setErrors((prev) => ({ ...prev, slot: undefined, vehicleType: undefined }));
  };

  const notFound = id && !getLocationById(id);

  return (
    <section className="section has-mobile-bar" style={{ paddingTop: 28 }}>
      <div className="container">
        <div style={{ marginBottom: 16 }}>
          <Link to="/listings" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
            <ArrowLeft size={16} />
            Back to Parking Listings
          </Link>
        </div>

        {notFound && (
          <div className="alert-box alert-info" style={{ marginBottom: 18 }}>
            <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              We couldn&apos;t find parking ID <strong>{id}</strong>, so we pre-selected{' '}
              <strong>{location.name}</strong> below.
            </span>
          </div>
        )}

        {/* Location Banner */}
        <div className="location-hero-bar">
          <div className="location-hero-inner">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                <span className="pill" style={{ background: 'rgba(52, 211, 153, 0.18)', color: '#6ee7b7', border: '1px solid rgba(52, 211, 153, 0.35)' }}>
                  {location.area}
                </span>
                <span className="pill" style={{ background: 'rgba(255,255,255,0.12)', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.2)' }}>
                  {location.accentTag}
                </span>
                <span className="pill" style={{ background: 'rgba(255,255,255,0.08)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.14)' }}>
                  Demo Inventory
                </span>
              </div>
              <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', fontWeight: 800 }}>
                {location.name}
              </h1>
              <div className="location-hero-meta">
                <span>
                  <MapPin size={15} />
                  {location.address}
                </span>
                <span>
                  <Clock size={15} />
                  {location.operatingHours}
                </span>
                <span>
                  <Star size={15} fill="#fbbf24" color="#fbbf24" />
                  {location.rating.toFixed(1)} ({location.reviewCount} demo reviews)
                </span>
              </div>
            </div>

            <div className="location-hero-rate">
              <div style={{ fontSize: '0.76rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {vehicleType} Hourly Rate
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: '#34d399' }}>
                {formatCurrency(hourlyRate)}
                <span style={{ fontSize: '0.95rem', fontWeight: 500, color: '#cbd5e1' }}> / hr</span>
              </div>
            </div>
          </div>
        </div>

        <form className="booking-layout" onSubmit={handleSubmit} noValidate>
          {/* Left Column: Details + Booking Form + Slot Picker */}
          <div>
            {/* Step 1: Booking Details */}
            <div className="panel">
              <h2 className="panel-title">
                <Calendar size={19} />
                1. Configure your parking reservation
              </h2>

              <div className="booking-form-grid">
                <div className="form-field full">
                  <label htmlFor="book-location" className="form-label">
                    <MapPin size={14} />
                    Parking Location
                  </label>
                  <select
                    id="book-location"
                    className="form-select"
                    value={locationId}
                    onChange={(e) => handleLocationChange(e.target.value)}
                  >
                    {PARKING_LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.area} — {loc.name} (from ₹{Math.min(...Object.values(loc.rates))}/hr)
                      </option>
                    ))}
                  </select>
                  {errors.locationId && <span className="field-error">{errors.locationId}</span>}
                </div>

                <div className="form-field full">
                  <span className="form-label">
                    <Car size={14} />
                    Select Vehicle Type
                  </span>
                  <div className="vehicle-selector-grid">
                    {VEHICLE_TYPES.map((vt) => {
                      const supported = location.vehicleTypes.includes(vt);
                      const active = vehicleType === vt;
                      return (
                        <button
                          key={vt}
                          type="button"
                          disabled={!supported}
                          className={`vehicle-option ${active ? 'active' : ''}`}
                          onClick={() => handleVehicleChange(vt)}
                        >
                          <VehicleIcon type={vt} />
                          <span className="vehicle-option-name">{vt}</span>
                          <span className="vehicle-option-rate">
                            {supported ? `₹${getHourlyRate(location, vt)}/hr` : 'Not available'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.vehicleType && <span className="field-error">{errors.vehicleType}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="book-date" className="form-label">
                    <Calendar size={14} />
                    Date
                  </label>
                  <input
                    id="book-date"
                    type="date"
                    min={getTodayStr()}
                    className={`form-input ${errors.date ? 'error' : ''}`}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setErrors((prev) => ({ ...prev, date: undefined }));
                    }}
                  />
                  {errors.date && <span className="field-error">{errors.date}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="book-plate" className="form-label">
                    <Car size={14} />
                    Vehicle Number (Optional)
                  </label>
                  <input
                    id="book-plate"
                    type="text"
                    placeholder="e.g. MH 12 AB 1234"
                    className={`form-input ${errors.vehicleNumber ? 'error' : ''}`}
                    value={vehicleNumber}
                    onChange={(e) => {
                      setVehicleNumber(e.target.value.toUpperCase());
                      setErrors((prev) => ({ ...prev, vehicleNumber: undefined }));
                    }}
                  />
                  {errors.vehicleNumber && <span className="field-error">{errors.vehicleNumber}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="book-entry" className="form-label">
                    <Clock size={14} />
                    Entry Time
                  </label>
                  <select
                    id="book-entry"
                    className={`form-select ${errors.entryTime ? 'error' : ''}`}
                    value={entryTime}
                    onChange={(e) => {
                      setEntryTime(e.target.value);
                      setErrors((prev) => ({ ...prev, entryTime: undefined, exitTime: undefined }));
                    }}
                  >
                    {TIME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors.entryTime && <span className="field-error">{errors.entryTime}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="book-exit" className="form-label">
                    <Clock size={14} />
                    Exit Time
                  </label>
                  <select
                    id="book-exit"
                    className={`form-select ${errors.exitTime ? 'error' : ''}`}
                    value={exitTime}
                    onChange={(e) => {
                      setExitTime(e.target.value);
                      setErrors((prev) => ({ ...prev, exitTime: undefined }));
                    }}
                  >
                    {TIME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors.exitTime && <span className="field-error">{errors.exitTime}</span>}
                </div>
              </div>
            </div>

            {/* Step 2: Interactive Slot Picker */}
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                <h2 className="panel-title" style={{ marginBottom: 0 }}>
                  <CheckCircle2 size={19} />
                  2. Select an available parking slot
                </h2>
                <span className={`pill ${availability.availableCount > 0 ? 'pill-green' : 'pill-danger'}`}>
                  {availability.availableCount} of {availability.totalCompatible} {vehicleType} bays free
                </span>
              </div>

              <SlotPicker
                slots={availability.slots}
                selectedSlotId={selectedSlotId}
                onSelectSlot={(slotId) => {
                  setSelectedSlotId(slotId);
                  setErrors((prev) => ({ ...prev, slot: undefined }));
                  setSubmitError('');
                }}
                vehicleType={vehicleType}
                validWindow={availability.validWindow}
              />

              {errors.slot && (
                <div className="alert-box alert-error">
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{errors.slot}</span>
                </div>
              )}
            </div>

            {/* Facility Info & Rules */}
            <div className="panel">
              <h2 className="panel-title">
                <Shield size={19} />
                Facility Amenities &amp; Demo Rules
              </h2>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
                {location.description}
              </p>
              <div className="chips-group" style={{ marginBottom: 16 }}>
                {location.amenities.map((amenity) => (
                  <span key={amenity} className="pill pill-navy">
                    {amenity}
                  </span>
                ))}
              </div>
              <ul className="rules-list">
                {location.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Live Price Summary */}
          <aside className="summary-sticky">
            <div className="panel">
              <h2 className="panel-title" style={{ marginBottom: 12 }}>
                Booking Summary
              </h2>

              <div>
                <div className="summary-row">
                  <span className="summary-label">Location</span>
                  <span className="summary-value">{location.area}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Facility</span>
                  <span className="summary-value" style={{ maxWidth: 190 }}>{location.name}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Vehicle Type</span>
                  <span className="summary-value">{vehicleType}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Selected Slot</span>
                  <span className="summary-value">
                    {selectedSlot ? (
                      <span className="pill pill-navy">{selectedSlot.label}</span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Not selected</span>
                    )}
                  </span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Date</span>
                  <span className="summary-value">{formatDisplayDate(date) || '—'}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Time Window</span>
                  <span className="summary-value">
                    {entryTime && exitTime ? `${formatTime12h(entryTime)} – ${formatTime12h(exitTime)}` : '—'}
                  </span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Duration</span>
                  <span className="summary-value">{hours > 0 ? formatDuration(hours) : '—'}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Hourly Rate</span>
                  <span className="summary-value">{formatCurrency(hourlyRate)} / hr</span>
                </div>
              </div>

              <div className="summary-total-box">
                <div className="summary-formula">
                  Formula: {hours > 0 ? `${hours} hr${hours === 1 ? '' : 's'}` : '0 hrs'} ×{' '}
                  {formatCurrency(hourlyRate)}/hr
                </div>
                <div className="summary-total-row">
                  <span className="summary-total-label">Total Charges</span>
                  <span className="summary-total-value">{formatCurrency(totalPrice)}</span>
                </div>
              </div>

              <button type="submit" className="btn btn-accent btn-lg btn-block">
                Confirm Booking
                <CheckCircle2 size={18} />
              </button>

              {submitError && (
                <div className="alert-box alert-error">
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="alert-box alert-info">
                <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  Demo mode: clicking <strong>Confirm Booking</strong> saves immediately to
                  LocalStorage. No payment gateway is charged.
                </span>
              </div>
            </div>
          </aside>

          {/* Mobile Sticky Bottom Bar */}
          <div className="mobile-booking-bar no-print">
            <div className="mobile-booking-bar-info">
              <div className="mobile-booking-bar-label">
                {selectedSlot ? `Bay ${selectedSlot.label}` : 'No slot selected'} ·{' '}
                {hours > 0 ? formatDuration(hours) : '0 hrs'}
              </div>
              <div className="mobile-booking-bar-price">{formatCurrency(totalPrice)}</div>
            </div>
            <button type="submit" className="btn btn-accent">
              Confirm Booking
              <CheckCircle2 size={16} />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
