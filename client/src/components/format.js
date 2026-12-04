// Display formatting from the "Display formatting" section of docs/api-contract.md.
const pad = (n) => String(n).padStart(2, '0');

export const formatDistance = (km) => `${Number(km).toFixed(1)} km`;

export function formatDuration(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

export const formatPace = (secondsPerKm) => `${Math.floor(secondsPerKm / 60)}:${pad(secondsPerKm % 60)} /km`;

export const formatSpeed = (kmh) => `${Number(kmh).toFixed(1)} km/h`;

export const formatKudos = (n) => `${n} kudos`;

export const formatSport = (sport) => (sport === 'ride' ? 'Ride' : 'Run');

// "2026-11-28" -> "Nov 28, 2026", read as a local calendar date (no timezone shift).
export function formatDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Today's date in the browser's local timezone as YYYY-MM-DD (not toISOString, which is UTC).
export function todayLocal() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
