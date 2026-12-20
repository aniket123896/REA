import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Copy, Printer, Search } from 'lucide-react';
import { useBookings } from '../context/BookingContext.jsx';
import { getBookingLifecycleStatus } from '../utils/bookingStorage.js';
import {
  formatCurrency,
  formatDisplayDate,
  formatDuration,
  formatTime12h,
} from '../utils/pricing.js';

function DeterministicPassPattern({ seed }) {
  const cells = useMemo(() => {
    const arr = [];
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isCorner =
          (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
        if (isCorner) {
          arr.push(true);
        } else {
          const bit = Math.abs(Math.imul(hash + r * 31 + c * 17, 2654435761)) % 3;
          arr.push(bit !== 0);
        }
      }
    }
    return arr;
  }, [seed]);

  return (
    <div className="qr-grid" title="Illustrative demo pass pattern (not a live gate QR)">
      {cells.map((on, idx) => (
        <span key={idx} className={`qr-cell ${on ? 'on' : ''}`} />
      ))}
    </div>
  );
}

export default function ConfirmationPage() {
  const { bookingId } = useParams();
  const { bookings } = useBookings();
  const [copied, setCopied] = useState(false);

  const booking = bookings.find((b) => b.id === bookingId);

  if (!booking) {
    return (
      <section className="section">
        <div className="container confirmation-wrap">
          <div className="empty-state">
            <div className="empty-icon">
              <Search size={24} />
            </div>
            <h2>Booking Not Found</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 420 }}>
              No reservation with ID <strong>{bookingId}</strong> exists in this browser&apos;s
              LocalStorage.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to="/bookings" className="btn btn-primary">
                Go to My Bookings
              </Link>
              <Link to="/listings" className="btn btn-outline">
                Browse Parking
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const lifecycle = getBookingLifecycleStatus(booking);
  const statusPill =
    lifecycle === 'cancelled'
      ? { className: 'pill-danger', label: 'Cancelled' }
      : lifecycle === 'completed'
      ? { className: 'pill-navy', label: 'Completed' }
      : { className: 'pill-green', label: 'Confirmed' };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(booking.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="section">
      <div className="container confirmation-wrap">
        <div className="confirmation-hero">
          <div className="success-icon-circle" style={{ background: lifecycle === 'cancelled' ? 'var(--danger-600)' : 'var(--green-500)' }}>
            <CheckCircle2 size={34} strokeWidth={2.4} />
          </div>
          <h1 className="page-title">
            {lifecycle === 'cancelled' ? 'Booking Cancelled' : 'Parking Spot Confirmed!'}
          </h1>
          <p className="page-subtitle">
            {lifecycle === 'cancelled'
              ? 'This reservation has been cancelled and its slot has been released.'
              : 'Your demonstration parking pass is saved locally in your browser.'}
          </p>
        </div>

        <article className="ticket-card">
          <div className="ticket-header">
            <div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Unique Booking ID
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                <span className="ticket-id">{booking.id}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn btn-sm no-print"
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    color: '#ffffff',
                    padding: '4px 9px',
                    fontSize: '0.75rem',
                  }}
                >
                  <Copy size={13} />
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <span className={`pill ${statusPill.className}`} style={{ fontSize: '0.84rem', padding: '6px 14px' }}>
              {statusPill.label}
            </span>
          </div>

          <div className="ticket-body">
            <div className="ticket-grid">
              <div>
                <div className="ticket-item-label">Parking Location</div>
                <div className="ticket-item-value">{booking.locationName}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
                  {booking.locationAddress}
                </div>
              </div>

              <div>
                <div className="ticket-item-label">Selected Slot</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <span className="pill pill-navy" style={{ fontSize: '1rem', padding: '6px 14px' }}>
                    Bay {booking.slotLabel}
                  </span>
                  <span className="pill pill-muted">{booking.vehicleType}</span>
                </div>
                {booking.vehicleNumber && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 5 }}>
                    Vehicle: <strong>{booking.vehicleNumber}</strong>
                  </div>
                )}
              </div>

              <div>
                <div className="ticket-item-label">Date &amp; Time</div>
                <div className="ticket-item-value">{formatDisplayDate(booking.date)}</div>
                <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  {formatTime12h(booking.entryTime)} – {formatTime12h(booking.exitTime)}
                </div>
              </div>

              <div>
                <div className="ticket-item-label">Booking Duration</div>
                <div className="ticket-item-value">{formatDuration(booking.hours)}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  Rate: {formatCurrency(booking.hourlyRate)} / hr
                </div>
              </div>
            </div>

            <div className="ticket-footer">
              <div>
                <div className="ticket-item-label">
                  Total Charges ({booking.hours} × {formatCurrency(booking.hourlyRate)})
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '2rem',
                    fontWeight: 800,
                    color: lifecycle === 'cancelled' ? 'var(--text-muted)' : 'var(--green-700)',
                    textDecoration: lifecycle === 'cancelled' ? 'line-through' : 'none',
                  }}
                >
                  {formatCurrency(booking.totalPrice)}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Demo booking pass · No real payment processed
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <DeterministicPassPattern seed={booking.id} />
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  DEMO PASS ID
                </span>
              </div>
            </div>
          </div>
        </article>

        <div className="ticket-actions">
          <Link to="/bookings" className="btn btn-primary btn-lg">
            <CalendarCheck size={18} />
            View My Bookings
          </Link>
          <button type="button" className="btn btn-outline btn-lg" onClick={() => window.print()}>
            <Printer size={18} />
            Print Pass
          </button>
          <Link to="/listings" className="btn btn-ghost btn-lg">
            Book Another Spot
          </Link>
        </div>
      </div>
    </section>
  );
}
