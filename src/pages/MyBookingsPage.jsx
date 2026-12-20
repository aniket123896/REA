import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Eye,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useBookings } from '../context/BookingContext.jsx';
import { getBookingLifecycleStatus } from '../utils/bookingStorage.js';
import {
  formatCurrency,
  formatDisplayDate,
  formatDuration,
  formatTime12h,
} from '../utils/pricing.js';
import ConfirmModal from '../components/ConfirmModal.jsx';

export default function MyBookingsPage() {
  const { bookings, stats, cancelBooking, resetAllDemoData } = useBookings();
  const [tab, setTab] = useState('upcoming');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [feedback, setFeedback] = useState('');

  const classified = useMemo(() => {
    const nowMs = Date.now();
    return bookings
      .map((booking) => ({
        booking,
        lifecycle: getBookingLifecycleStatus(booking, nowMs),
      }))
      .sort((a, b) => new Date(b.booking.createdAt).getTime() - new Date(a.booking.createdAt).getTime());
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    if (tab === 'upcoming') {
      return classified.filter((item) => item.lifecycle === 'upcoming');
    }
    if (tab === 'history') {
      return classified.filter((item) => item.lifecycle === 'completed' || item.lifecycle === 'cancelled');
    }
    return classified;
  }, [classified, tab]);

  const confirmCancel = () => {
    if (!pendingCancel) return;
    const cancelled = cancelBooking(pendingCancel.id);
    setPendingCancel(null);
    if (cancelled) {
      setFeedback(
        `Booking ${cancelled.id} at ${cancelled.locationName} (Bay ${cancelled.slotLabel}) was cancelled and the slot is now available again.`
      );
      setTimeout(() => setFeedback(''), 6000);
    }
  };

  const confirmReset = () => {
    resetAllDemoData();
    setShowResetModal(false);
    setTab('all');
    setFeedback('Demonstration bookings have been reset to the default sample state.');
    setTimeout(() => setFeedback(''), 5000);
  };

  return (
    <div>
      <section className="page-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <span className="pill pill-navy" style={{ marginBottom: 8 }}>
              Saved in LocalStorage
            </span>
            <h1 className="page-title">My Bookings</h1>
            <p className="page-subtitle">
              Track upcoming reservations, review history, and cancel anytime to free up the slot.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowResetModal(true)}>
              <RotateCcw size={15} />
              Reset Demo Data
            </button>
            <Link to="/listings" className="btn btn-accent">
              <Plus size={16} />
              New Booking
            </Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container">
          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-value">{stats.total}</div>
              <div className="stat-card-label">Total Bookings</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-value" style={{ color: 'var(--green-700)' }}>
                {stats.upcoming}
              </div>
              <div className="stat-card-label">Upcoming Active</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-value" style={{ color: 'var(--navy-700)' }}>
                {stats.completed}
              </div>
              <div className="stat-card-label">Completed History</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-value" style={{ color: 'var(--danger-600)' }}>
                {stats.cancelled}
              </div>
              <div className="stat-card-label">Cancelled</div>
            </div>
          </div>

          {feedback && (
            <div className="alert-box alert-success" style={{ marginBottom: 20 }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{feedback}</span>
            </div>
          )}

          {/* Tabs */}
          <div className="tabs-bar">
            <div className="tabs" role="tablist" aria-label="Filter bookings">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'upcoming'}
                className={`tab-btn ${tab === 'upcoming' ? 'active' : ''}`}
                onClick={() => setTab('upcoming')}
              >
                Upcoming ({stats.upcoming})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'history'}
                className={`tab-btn ${tab === 'history' ? 'active' : ''}`}
                onClick={() => setTab('history')}
              >
                History ({stats.completed + stats.cancelled})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'all'}
                className={`tab-btn ${tab === 'all' ? 'active' : ''}`}
                onClick={() => setTab('all')}
              >
                All ({stats.total})
              </button>
            </div>
          </div>

          {/* Bookings List */}
          {visibleBookings.length > 0 ? (
            <div className="bookings-list">
              {visibleBookings.map(({ booking, lifecycle }) => {
                const badgeClass =
                  lifecycle === 'upcoming'
                    ? 'pill-green'
                    : lifecycle === 'completed'
                    ? 'pill-navy'
                    : 'pill-danger';
                const badgeLabel =
                  lifecycle === 'upcoming'
                    ? 'Confirmed · Upcoming'
                    : lifecycle === 'completed'
                    ? 'Completed'
                    : 'Cancelled';

                return (
                  <article key={booking.id} className="booking-card">
                    <div className="booking-card-top">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                          <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 700, fontSize: '0.84rem', color: 'var(--navy-700)' }}>
                            {booking.id}
                          </span>
                          <span className={`pill ${badgeClass}`}>{badgeLabel}</span>
                          {booking.isDemoSeed && <span className="pill pill-muted">Sample Booking</span>}
                        </div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                          {booking.locationName}
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
                          <MapPin size={14} />
                          {booking.locationAddress}
                        </p>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div className="meta-label">Total Charges</div>
                        <div
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '1.35rem',
                            fontWeight: 800,
                            color: lifecycle === 'cancelled' ? 'var(--text-muted)' : 'var(--green-700)',
                            textDecoration: lifecycle === 'cancelled' ? 'line-through' : 'none',
                          }}
                        >
                          {formatCurrency(booking.totalPrice)}
                        </div>
                      </div>
                    </div>

                    <div className="booking-card-grid">
                      <div>
                        <div className="meta-label">Slot</div>
                        <div style={{ fontWeight: 700, marginTop: 2 }}>Bay {booking.slotLabel}</div>
                      </div>
                      <div>
                        <div className="meta-label">Vehicle</div>
                        <div style={{ fontWeight: 600, marginTop: 2 }}>
                          {booking.vehicleType}
                          {booking.vehicleNumber ? ` · ${booking.vehicleNumber}` : ''}
                        </div>
                      </div>
                      <div>
                        <div className="meta-label">Date</div>
                        <div style={{ fontWeight: 600, marginTop: 2 }}>{formatDisplayDate(booking.date)}</div>
                      </div>
                      <div>
                        <div className="meta-label">Time Window</div>
                        <div style={{ fontWeight: 600, marginTop: 2 }}>
                          {formatTime12h(booking.entryTime)} – {formatTime12h(booking.exitTime)}
                        </div>
                      </div>
                      <div>
                        <div className="meta-label">Duration</div>
                        <div style={{ fontWeight: 600, marginTop: 2 }}>
                          {formatDuration(booking.hours)} ({formatCurrency(booking.hourlyRate)}/hr)
                        </div>
                      </div>
                    </div>

                    <div className="booking-card-actions">
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {lifecycle === 'cancelled' && booking.cancelledAt
                          ? `Cancelled on ${new Date(booking.cancelledAt).toLocaleString('en-IN')}`
                          : `Booked on ${new Date(booking.createdAt).toLocaleString('en-IN')}`}
                      </span>

                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <Link to={`/confirmation/${booking.id}`} className="btn btn-outline btn-sm">
                          <Eye size={15} />
                          View Pass
                        </Link>
                        {lifecycle === 'upcoming' && (
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => setPendingCancel(booking)}
                          >
                            <Trash2 size={15} />
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <CalendarCheck size={24} />
              </div>
              <h3>
                {tab === 'upcoming'
                  ? 'No upcoming parking bookings'
                  : tab === 'history'
                  ? 'No past or cancelled bookings yet'
                  : 'No bookings recorded'}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 420 }}>
                Explore Pune&apos;s 8 demonstration parking locations and reserve a slot in seconds.
              </p>
              <Link to="/listings" className="btn btn-primary">
                Find a Parking Spot
              </Link>
            </div>
          )}
        </div>
      </section>

      <ConfirmModal
        open={Boolean(pendingCancel)}
        danger
        title="Cancel this parking booking?"
        message={
          pendingCancel
            ? `Are you sure you want to cancel booking ${pendingCancel.id} for Bay ${pendingCancel.slotLabel} at ${pendingCancel.locationName} (${formatDisplayDate(pendingCancel.date)}, ${formatTime12h(pendingCancel.entryTime)}–${formatTime12h(pendingCancel.exitTime)})? The slot will immediately become available for new reservations.`
            : ''
        }
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Booking"
        onConfirm={confirmCancel}
        onClose={() => setPendingCancel(null)}
      />

      <ConfirmModal
        open={showResetModal}
        title="Reset demonstration data?"
        message="This will replace your current LocalStorage bookings with the 2 initial sample Pune bookings."
        confirmLabel="Reset Data"
        cancelLabel="Cancel"
        onConfirm={confirmReset}
        onClose={() => setShowResetModal(false)}
      />
    </div>
  );
}
