import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Clock, Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { PARKING_LOCATIONS, VEHICLE_TYPES, getHourlyRate } from '../data/parkingLocations.js';
import { useBookings } from '../context/BookingContext.jsx';
import { getLocationAvailability } from '../utils/bookingStorage.js';
import { generateTimeOptions, getDefaultBookingWindow, getTodayStr } from '../utils/pricing.js';
import ParkingCard from '../components/ParkingCard.jsx';

const TIME_OPTIONS = generateTimeOptions(30);

export default function ListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { bookings } = useBookings();
  const defaults = useMemo(() => getDefaultBookingWindow(), []);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [vehicleType, setVehicleType] = useState(searchParams.get('vehicle') || 'All');
  const [date, setDate] = useState(searchParams.get('date') || defaults.date);
  const [entryTime, setEntryTime] = useState(searchParams.get('entry') || defaults.entryTime);
  const [exitTime, setExitTime] = useState(searchParams.get('exit') || defaults.exitTime);
  const [maxPrice, setMaxPrice] = useState(70);
  const [coveredOnly, setCoveredOnly] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');

  // Sync URL query changes (e.g. clicking footer popular area links)
  useEffect(() => {
    const qParam = searchParams.get('q');
    const vParam = searchParams.get('vehicle');
    const dParam = searchParams.get('date');
    if (qParam !== null) setQuery(qParam);
    if (vParam !== null) setVehicleType(vParam);
    if (dParam !== null) setDate(dParam);
  }, [searchParams]);

  const queryParamsString = useMemo(() => {
    const p = new URLSearchParams();
    if (vehicleType && vehicleType !== 'All') p.set('vehicle', vehicleType);
    if (date) p.set('date', date);
    if (entryTime) p.set('entry', entryTime);
    if (exitTime) p.set('exit', exitTime);
    return p.toString();
  }, [vehicleType, date, entryTime, exitTime]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();

    const items = PARKING_LOCATIONS.map((location) => {
      const availability = getLocationAvailability(location, bookings, {
        date,
        entryTime,
        exitTime,
        vehicleType,
      });
      const rate =
        vehicleType !== 'All' ? getHourlyRate(location, vehicleType) : location.hourlyRate;
      return { location, availability, rate };
    }).filter(({ location, rate }) => {
      if (q) {
        const hay = `${location.name} ${location.area} ${location.address} ${location.landmark} ${location.pincode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (vehicleType !== 'All' && !location.vehicleTypes.includes(vehicleType)) {
        return false;
      }
      if (rate > maxPrice) return false;
      if (coveredOnly && !location.covered) return false;
      return true;
    });

    items.sort((a, b) => {
      if (sortBy === 'price-asc') return a.rate - b.rate;
      if (sortBy === 'price-desc') return b.rate - a.rate;
      if (sortBy === 'slots-desc') return b.availability.availableCount - a.availability.availableCount;
      if (sortBy === 'rating-desc') return b.location.rating - a.location.rating;
      return Number(b.location.featured) - Number(a.location.featured);
    });

    return items;
  }, [query, vehicleType, date, entryTime, exitTime, maxPrice, coveredOnly, sortBy, bookings]);

  const resetFilters = () => {
    setQuery('');
    setVehicleType('All');
    setDate(defaults.date);
    setEntryTime(defaults.entryTime);
    setExitTime(defaults.exitTime);
    setMaxPrice(70);
    setCoveredOnly(false);
    setSortBy('recommended');
    setSearchParams({});
  };

  const invalidWindow = entryTime >= exitTime;

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
            <span className="pill pill-green">Pune Demonstration Inventory</span>
            <span className="pill pill-navy">{PARKING_LOCATIONS.length} Locations</span>
          </div>
          <h1 className="page-title">Parking Locations in Pune</h1>
          <p className="page-subtitle">
            Search, filter by vehicle type or hourly rate, and check sample slot availability for your
            preferred time window.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container">
          {/* Filters Panel */}
          <div className="filters-panel">
            <div className="filters-top-row">
              <div className="form-field">
                <label htmlFor="filter-search" className="form-label">
                  <Search size={14} />
                  Search Area, Name, or Address
                </label>
                <div className="input-with-icon">
                  <Search size={16} />
                  <input
                    id="filter-search"
                    type="text"
                    className="form-input"
                    placeholder="FC Road, Kothrud, Railway Station..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="filter-date" className="form-label">
                  <Calendar size={14} />
                  Date
                </label>
                <input
                  id="filter-date"
                  type="date"
                  className="form-input"
                  min={getTodayStr()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="filter-entry" className="form-label">
                  <Clock size={14} />
                  Entry
                </label>
                <select
                  id="filter-entry"
                  className="form-select"
                  value={entryTime}
                  onChange={(e) => setEntryTime(e.target.value)}
                >
                  {TIME_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="filter-exit" className="form-label">
                  <Clock size={14} />
                  Exit
                </label>
                <select
                  id="filter-exit"
                  className={`form-select ${invalidWindow ? 'error' : ''}`}
                  value={exitTime}
                  onChange={(e) => setExitTime(e.target.value)}
                >
                  {TIME_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="filter-sort" className="form-label">
                  <SlidersHorizontal size={14} />
                  Sort By
                </label>
                <select
                  id="filter-sort"
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="recommended">Recommended</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="slots-desc">Most Slots Available</option>
                  <option value="rating-desc">Highest Rated</option>
                </select>
              </div>
            </div>

            {invalidWindow && (
              <div className="alert-box alert-error" style={{ marginTop: 0 }}>
                Exit time must be later than entry time to check accurate slot availability.
              </div>
            )}

            <div className="filters-bottom-row">
              <div className="chips-group" role="group" aria-label="Filter by vehicle type">
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Filter size={13} />
                  Vehicle:
                </span>
                {['All', ...VEHICLE_TYPES].map((vt) => (
                  <button
                    key={vt}
                    type="button"
                    className={`chip ${vehicleType === vt ? 'active' : ''}`}
                    onClick={() => setVehicleType(vt)}
                  >
                    {vt}
                  </button>
                ))}
                <button
                  type="button"
                  className={`chip ${coveredOnly ? 'active' : ''}`}
                  onClick={() => setCoveredOnly((v) => !v)}
                >
                  Covered Only
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <label
                  htmlFor="filter-max-price"
                  style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--navy-900)', display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  Max Rate: <span style={{ color: 'var(--green-700)' }}>₹{maxPrice}/hr</span>
                  <input
                    id="filter-max-price"
                    type="range"
                    min={15}
                    max={70}
                    step={5}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    style={{ accentColor: 'var(--navy-900)' }}
                  />
                </label>

                <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                  <RotateCcw size={14} />
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Summary Row */}
          <div className="results-summary">
            <span>
              Showing <strong style={{ color: 'var(--navy-900)' }}>{filteredItems.length}</strong> of{' '}
              {PARKING_LOCATIONS.length} parking locations in Pune
              {query.trim() ? ` matching "${query.trim()}"` : ''}
            </span>
            <span style={{ fontSize: '0.82rem' }}>
              Window: <strong>{date}</strong> · {entryTime}–{exitTime}
            </span>
          </div>

          {/* Listings Grid or Empty State */}
          {filteredItems.length > 0 ? (
            <div className="cards-grid">
              {filteredItems.map(({ location, availability }) => (
                <ParkingCard
                  key={location.id}
                  location={location}
                  availability={availability}
                  selectedVehicle={vehicleType}
                  queryParamsString={queryParamsString}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Search size={24} />
              </div>
              <h3>No parking spots match your filters</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 420, fontSize: '0.92rem' }}>
                Try broadening your search area, increasing the maximum hourly rate, or choosing a
                different vehicle type.
              </p>
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                <RotateCcw size={15} />
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
