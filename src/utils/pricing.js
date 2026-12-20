// Pure date, time, duration, and pricing helpers for ParkEasy

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function formatLocalDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getTodayStr() {
  return formatLocalDate(new Date());
}

export function addDaysStr(baseDateStr, days) {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return formatLocalDate(dt);
}

/**
 * Generates default entry/exit times rounded up to the next hour (or 30m)
 * while staying within today's reasonable window.
 */
export function getDefaultBookingWindow() {
  const now = new Date();
  const nextHour = now.getHours() + 1;
  if (nextHour >= 21) {
    return {
      date: addDaysStr(getTodayStr(), 1),
      entryTime: '10:00',
      exitTime: '12:00',
    };
  }
  const entryHour = Math.max(8, nextHour);
  const exitHour = Math.min(23, entryHour + 2);
  return {
    date: getTodayStr(),
    entryTime: `${pad2(entryHour)}:00`,
    exitTime: `${pad2(exitHour)}:00`,
  };
}

export function generateTimeOptions(stepMinutes = 30) {
  const options = [];
  for (let mins = 0; mins < 24 * 60; mins += stepMinutes) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const value = `${pad2(h)}:${pad2(m)}`;
    options.push({ value, label: formatTime12h(value) });
  }
  return options;
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${period}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function toTimestamp(dateStr, timeStr) {
  if (!dateStr || !timeStr) return NaN;
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  if ([y, m, d, hh, mm].some((v) => Number.isNaN(v))) return NaN;
  return new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
}

export function calculateHours(dateStr, entryTime, exitTime) {
  const start = toTimestamp(dateStr, entryTime);
  const end = toTimestamp(dateStr, exitTime);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    return 0;
  }
  const diffMs = end - start;
  return Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
}

/**
 * Core pricing formula: Total price = Parking hours × Hourly rate
 */
export function calculateTotalPrice(hours, hourlyRate) {
  if (!hours || hours <= 0 || !hourlyRate || hourlyRate <= 0) return 0;
  return Math.round(hours * hourlyRate * 100) / 100;
}

export function formatCurrency(amount) {
  if (Number.isNaN(Number(amount))) return '₹0';
  const num = Number(amount);
  return `₹${Number.isInteger(num) ? num : num.toFixed(2)}`;
}

export function formatDuration(hours) {
  if (!hours || hours <= 0) return '0 hrs';
  if (hours === 1) return '1 hr';
  if (Number.isInteger(hours)) return `${hours} hrs`;
  const whole = Math.floor(hours);
  const mins = Math.round((hours - whole) * 60);
  if (whole === 0) return `${mins} mins`;
  return mins === 0 ? `${whole} hrs` : `${whole} hr ${mins} min`;
}

/**
 * Strict half-open interval overlap check: [startA, endA) overlaps [startB, endB)
 */
export function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

export function isSlotCompatible(slot, vehicleType) {
  if (!vehicleType) return true;
  return slot.vehicleTypes.includes(vehicleType);
}
