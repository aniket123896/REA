import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PARKING_LOCATIONS, VEHICLE_TYPES } from '../data/parkingLocations.js';
import { useBookings } from '../context/BookingContext.jsx';
import { getLocationAvailability } from '../utils/bookingStorage.js';
import { getDefaultBookingWindow, getTodayStr } from '../utils/pricing.js';
import ParkingCard from '../components/ParkingCard.jsx';

const QUICK_AREAS = ['FC Road', 'Hinjawadi', 'Baner', 'Viman Nagar', 'Kothrud', 'Shivajinagar'];

export default function HomePage() {
  const navigate = useNavigate();
  const { bookings } = useBookings();
  const defaultWindow = useMemo(() => getDefaultBookingWindow(), []);

  const [query, setQuery] = useState('');
  const [vehicleType, setVehicleType] = useState('All');
  const [date, setDate] = useState(defaultWindow.date);
  const [showSuggest, setShowSuggest] = useState(false);

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return PARKING_LOCATIONS.slice(0, 6);
    return PARKING_LOCATIONS.filter(
      (loc) =>
        loc.name.toLowerCase().includes(trimmed) ||
        loc.area.toLowerCase().includes(trimmed) ||
        loc.address.toLowerCase().includes(trimmed) ||
        loc.landmark.toLowerCase().includes(trimmed)
    );
  }, [query]);

  const featuredLocations = useMemo(() => PARKING_LOCATIONS.filter((l) => l.featured), []);

  const totalDemoSlots = useMemo(
    () => PARKING_LOCATIONS.reduce((sum, loc) => sum + loc.slots.length, 0),
    []
  );

  const minHourlyRate = useMemo(
    () => Math.min(...PARKING_LOCATIONS.map((loc) => Math.min(...Object.values(loc.rates)))),
    []
  );

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (vehicleType && vehicleType !== 'All') params.set('vehicle', vehicleType);
    if (date) params.set('date', date);
    navigate(`/listings?${params.toString()}`);
  };

  const handleQuickArea = (area) => {
    const params = new URLSearchParams({ q: area });
    if (date) params.set('date', date);
    navigate(`/listings?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <span className="pill pill-green">
                <Sparkles size={13} />
                Smart Parking Across Pune · Demo Inventory
              </span>
            </div>

            <h1 className="hero-title">
              Find Your Parking Spot, <span className="hero-title-accent">Instantly.</span>
            </h1>

            <p className="hero-subtitle">
              Skip circling busy Pune streets. Search verified-format sample locations from FC Road
              to Hinjawadi, lock an exact slot without overlaps, and manage bookings in seconds.
            </p>

            <form className="hero-search-card" onSubmit={handleSearch}>
              <div className="hero-search-grid">
                <div className="form-field search-suggest-wrap">
                  <label htmlFor="hero-location" className="form-label">
                    <MapPin size={14} />
                    Location in Pune
                  </label>
                  <div className="input-with-icon">
                    <Search size={16} />
                    <input
                      id="hero-location"
                      type="text"
                      className="form-input"
                      placeholder="Try FC Road, Baner, Hinjawadi..."
                      value={query}
                      onFocus={() => setShowSuggest(true)}
                      onBlur={() => setTimeout(() => setShowSuggest(false), 160)}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setShowSuggest(true);
                      }}
                    />
                  </div>

                  {showSuggest && suggestions.length > 0 && (
                    <div className="suggest-dropdown" role="listbox" aria-label="Pune parking suggestions">
                      {suggestions.map((loc) => (
                        <button
                          key={loc.id}
                          type="button"
                          className="suggest-item"
                          onMouseDown={() => {
                            setQuery(loc.area);
                            setShowSuggest(false);
                          }}
                        >
                          <div>
                            <div className="suggest-item-title">{loc.area}</div>
                            <div className="suggest-item-sub">{loc.name}</div>
                          </div>
                          <span className="pill pill-navy">₹{loc.hourlyRate}/hr</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="hero-vehicle" className="form-label">
                    <Car size={14} />
                    Vehicle
                  </label>
                  <select
                    id="hero-vehicle"
                    className="form-select"
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                  >
                    <option value="All">All Types</option>
                    {VEHICLE_TYPES.map((vt) => (
                      <option key={vt} value={vt}>
                        {vt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="hero-date" className="form-label">
                    <Calendar size={14} />
                    Date
                  </label>
                  <input
                    id="hero-date"
                    type="date"
                    className="form-input"
                    min={getTodayStr()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-accent btn-lg">
                  Search Parking
                  <ArrowRight size={17} />
                </button>
              </div>

              <div className="hero-quick-areas">
                <span>Popular:</span>
                {QUICK_AREAS.map((area) => (
                  <button
                    key={area}
                    type="button"
                    className="hero-area-btn"
                    onClick={() => handleQuickArea(area)}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </form>
          </div>

          {/* Right Hero Visual Card */}
          <div className="hero-visual-card" aria-label="Interactive slot layout preview">
            <div className="hero-visual-top">
              <div>
                <div className="hero-visual-title">FC Road Plaza · Ground Deck</div>
                <div className="hero-visual-sub">Sample slot map preview (demo data)</div>
              </div>
              <span className="pill pill-green">Demo Bay Map</span>
            </div>

            <div className="hero-mini-map">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.76rem',
                  color: '#cbd5e1',
                }}
              >
                <span>Zone A · Standard Cars</span>
                <span>Entry Gate 1 →</span>
              </div>
              <div className="hero-bay-grid">
                <div className="hero-bay free">A1</div>
                <div className="hero-bay taken">A2</div>
                <div className="hero-bay selected">A3</div>
                <div className="hero-bay free">A4</div>
                <div className="hero-bay free">S1</div>
                <div className="hero-bay free">S2</div>
                <div className="hero-bay free">E1 ⚡</div>
                <div className="hero-bay free">B1</div>
              </div>
            </div>

            <div className="hero-stats-row">
              <div className="hero-stat-box">
                <div className="hero-stat-value">{PARKING_LOCATIONS.length}</div>
                <div className="hero-stat-label">Pune Hubs</div>
              </div>
              <div className="hero-stat-box">
                <div className="hero-stat-value">{totalDemoSlots}</div>
                <div className="hero-stat-label">Demo Bays</div>
              </div>
              <div className="hero-stat-box">
                <div className="hero-stat-value">₹{minHourlyRate}+</div>
                <div className="hero-stat-label">Per Hour</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section section-surface">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Park in three quick steps</h2>
              <p className="section-subtitle">
                Transparent hourly pricing and zero overlapping reservations.
              </p>
            </div>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-icon">
                <Search size={22} />
              </div>
              <h3 className="step-title">1. Search &amp; Filter Pune Hubs</h3>
              <p className="step-desc">
                Browse 8 key Pune locations by area, hourly rate, vehicle type (Car, Bike, SUV, EV),
                or covered roof amenities.
              </p>
            </div>

            <div className="step-card">
              <div className="step-icon">
                <CheckCircle2 size={22} />
              </div>
              <h3 className="step-title">2. Choose Your Exact Slot</h3>
              <p className="step-desc">
                Pick date, entry, and exit times. Overlapping bays are locked automatically while
                compatible open slots stay clickable.
              </p>
            </div>

            <div className="step-card">
              <div className="step-icon">
                <Clock size={22} />
              </div>
              <h3 className="step-title">3. Confirm &amp; Manage Anytime</h3>
              <p className="step-desc">
                Get an instant booking ID with automatic charge calculation. Cancel anytime from My
                Bookings to release the bay.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Parking Locations */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured parking locations in Pune</h2>
              <p className="section-subtitle">
                Availability reflects the demonstration schedule for {defaultWindow.date} (
                {defaultWindow.entryTime}–{defaultWindow.exitTime}).
              </p>
            </div>
            <Link to="/listings" className="btn btn-outline">
              View All {PARKING_LOCATIONS.length} Locations
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="cards-grid">
            {featuredLocations.map((location) => {
              const availability = getLocationAvailability(location, bookings, {
                date: defaultWindow.date,
                entryTime: defaultWindow.entryTime,
                exitTime: defaultWindow.exitTime,
              });
              return (
                <ParkingCard
                  key={location.id}
                  location={location}
                  availability={availability}
                  selectedVehicle="All"
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Value Strip */}
      <section className="section section-surface">
        <div className="container">
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-icon" style={{ background: 'var(--navy-50)', color: 'var(--navy-900)' }}>
                <ShieldCheck size={22} />
              </div>
              <h3 className="step-title">Overlap-Free Guarantee</h3>
              <p className="step-desc">
                Every booking checks exact entry and exit intervals in LocalStorage so the same bay
                cannot be double-booked.
              </p>
            </div>
            <div className="step-card">
              <div className="step-icon" style={{ background: 'var(--navy-50)', color: 'var(--navy-900)' }}>
                <Zap size={22} />
              </div>
              <h3 className="step-title">EV-Ready Demonstration Bays</h3>
              <p className="step-desc">
                Filter quickly for hubs with dedicated EV charging bays across FC Road, Baner,
                Hinjawadi, Kothrud, Shivajinagar, and Viman Nagar.
              </p>
            </div>
            <div className="step-card">
              <div className="step-icon" style={{ background: 'var(--navy-50)', color: 'var(--navy-900)' }}>
                <Car size={22} />
              </div>
              <h3 className="step-title">Instant Cancellation</h3>
              <p className="step-desc">
                Changed plans? Cancel any upcoming reservation in My Bookings and the slot becomes
                immediately available again.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
