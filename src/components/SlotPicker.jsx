import { useMemo } from 'react';
import { Check, Lock, Zap } from 'lucide-react';

export default function SlotPicker({ slots, selectedSlotId, onSelectSlot, vehicleType, validWindow }) {
  const groupedZones = useMemo(() => {
    const map = new Map();
    for (const slot of slots) {
      if (!map.has(slot.zone)) {
        map.set(slot.zone, []);
      }
      map.get(slot.zone).push(slot);
    }
    return Array.from(map.entries());
  }, [slots]);

  return (
    <div>
      <div className="slot-legend">
        <span className="legend-item">
          <span className="legend-swatch free" />
          Available
        </span>
        <span className="legend-item">
          <span className="legend-swatch selected" />
          Selected
        </span>
        <span className="legend-item">
          <span className="legend-swatch booked" />
          Reserved (Overlap)
        </span>
        <span className="legend-item">
          <span className="legend-swatch incompatible" />
          Other Vehicle Type
        </span>
      </div>

      {!validWindow && (
        <div className="alert-box alert-info" style={{ marginBottom: 14 }}>
          Select a valid date, entry time, and exit time above to check overlapping reservations.
        </div>
      )}

      {groupedZones.map(([zoneName, zoneSlots]) => (
        <div key={zoneName} className="slot-zone">
          <div className="slot-zone-title">{zoneName}</div>
          <div className="slot-grid">
            {zoneSlots.map((slot) => {
              const isSelected = selectedSlotId === slot.id;
              const isBooked = slot.compatible && Boolean(slot.conflict);
              const isIncompatible = !slot.compatible;
              const disabled = isBooked || isIncompatible || !validWindow;

              let statusClass = '';
              let subLabel = 'Free';
              if (isSelected) {
                statusClass = 'selected';
                subLabel = 'Selected';
              } else if (isBooked) {
                statusClass = 'booked';
                subLabel = 'Booked';
              } else if (isIncompatible) {
                statusClass = 'incompatible';
                subLabel = slot.vehicleTypes[0];
              } else if (slot.vehicleTypes.includes('EV')) {
                subLabel = 'EV Free';
              }

              const title = isBooked
                ? `Reserved ${slot.conflict.entryTime}–${slot.conflict.exitTime} on ${slot.conflict.date} (${slot.conflict.id})`
                : isIncompatible
                ? `Supports ${slot.vehicleTypes.join(', ')} only (not ${vehicleType})`
                : `${slot.label} · ${slot.slotType}`;

              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={disabled}
                  title={title}
                  className={`slot-tile ${statusClass}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectSlot(slot.id)}
                >
                  <span className="slot-code" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    {isSelected && <Check size={13} strokeWidth={3} />}
                    {isBooked && <Lock size={12} />}
                    {!isSelected && !isBooked && slot.vehicleTypes.includes('EV') && <Zap size={12} />}
                    {slot.label}
                  </span>
                  <span className="slot-sub">{subLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
