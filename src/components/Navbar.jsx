import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CalendarCheck, Car, MapPin, Menu, X } from 'lucide-react';
import { useBookings } from '../context/BookingContext.jsx';

export default function Navbar() {
  const { stats } = useBookings();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="demo-strip">
        <div className="container demo-strip-inner">
          <span className="demo-strip-dot" />
          <span>
            <strong>Demonstration Data:</strong> Pune parking locations, slots, and rates are sample
            inventory persisted in your browser&apos;s LocalStorage (no real payments or live sensors).
          </span>
        </div>
      </div>

      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">
              <Car size={20} strokeWidth={2.4} />
              <span className="brand-mark-dot" />
            </span>
            <span>
              Park<span className="brand-accent">Easy</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/listings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <MapPin size={16} />
              Parking Spots
            </NavLink>
            <NavLink to="/book" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Book Slot
            </NavLink>
            <NavLink to="/bookings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <CalendarCheck size={16} />
              My Bookings
              {stats.upcoming > 0 && <span className="nav-badge">{stats.upcoming}</span>}
            </NavLink>
          </nav>

          <div className="nav-actions">
            <span className="pill pill-green">Pune MVP</span>
            <Link to="/listings" className="btn btn-primary btn-sm">
              Find Parking
            </Link>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className={`mobile-drawer ${menuOpen ? 'open' : ''}`} aria-label="Mobile navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/listings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <MapPin size={16} />
            Parking Spots
          </NavLink>
          <NavLink to="/book" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            Book Slot
          </NavLink>
          <NavLink to="/bookings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <CalendarCheck size={16} />
            My Bookings
            {stats.upcoming > 0 && <span className="nav-badge">{stats.upcoming}</span>}
          </NavLink>
          <Link to="/listings" className="btn btn-primary btn-block" style={{ marginTop: 8 }} onClick={closeMenu}>
            Find Parking
          </Link>
        </nav>
      </header>
    </>
  );
}
