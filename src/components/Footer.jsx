import { Link } from 'react-router-dom';
import { Car, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand" style={{ color: '#ffffff', marginBottom: 12 }}>
              <span className="brand-mark" style={{ background: '#132d52' }} aria-hidden="true">
                <Car size={20} strokeWidth={2.4} />
                <span className="brand-mark-dot" style={{ borderColor: '#132d52' }} />
              </span>
              <span>
                Park<span style={{ color: '#34d399' }}>Easy</span>
              </span>
            </Link>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', maxWidth: 360 }}>
              Smart parking booking platform MVP designed for Pune commuters. Search locations, pick
              an exact bay, avoid overlapping reservations, and manage bookings instantly.
            </p>
          </div>

          <div>
            <div className="footer-title">Explore</div>
            <ul className="footer-links">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/listings">All Pune Parking Spots</Link>
              </li>
              <li>
                <Link to="/book">Reserve a Slot</Link>
              </li>
              <li>
                <Link to="/bookings">My Bookings</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="footer-title">Popular Areas</div>
            <ul className="footer-links">
              <li>
                <Link to="/listings?q=FC+Road">FC Road</Link>
              </li>
              <li>
                <Link to="/listings?q=Hinjawadi">Hinjawadi</Link>
              </li>
              <li>
                <Link to="/listings?q=Baner">Baner</Link>
              </li>
              <li>
                <Link to="/listings?q=Viman+Nagar">Viman Nagar</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={15} style={{ color: '#34d399' }} />
            All inventory &amp; bookings are demonstration data stored locally in your browser.
          </span>
          <span>ParkEasy MVP &copy; {new Date().getFullYear()} Pune</span>
        </div>
      </div>
    </footer>
  );
}
