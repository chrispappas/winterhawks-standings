import { UTC_OFFSET_HOURS } from './constants.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Game times are stored as local Winnipeg wall-clock strings: "2026-12-05T19:30".
function parts(iso) {
  const [date, time] = iso.split('T');
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return { year, month, day, hour, minute };
}

/** "7:30pm" */
export function formatTime(iso) {
  const { hour, minute } = parts(iso);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')}${hour < 12 ? 'am' : 'pm'}`;
}

/** { weekday: "Sat", date: "Dec 5" } */
export function formatDay(iso) {
  const { year, month, day } = parts(iso);
  return { weekday: WEEKDAYS[new Date(year, month - 1, day).getDay()], date: `${MONTHS[month - 1]} ${day}` };
}

/** 1 -> "1st", 4 -> "4th", 12 -> "12th" */
export function ordinal(n) {
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]);
}

/** The current Winnipeg wall-clock time in the same shape as game times: "2026-12-06T10:46". */
export function winnipegNow(now = new Date()) {
  return new Date(now.getTime() + UTC_OFFSET_HOURS * 36e5).toISOString().slice(0, 16);
}

/** "Dec 6 at 10:48am" (Winnipeg time) for the "Updated …" line. Takes a UTC ISO timestamp. */
export function formatUpdated(isoUtc) {
  const local = winnipegNow(new Date(isoUtc));
  return `${formatDay(local).date} at ${formatTime(local)}`;
}
