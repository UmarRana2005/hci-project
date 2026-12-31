// The API sends days as "2027-01-14" and times as "2027-01-14T18:40:00".
// Both are local, without a time zone.

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toDay(text) {
  const [year, month, day] = text.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

// ["Thu", "14 Jan"]
export function dayParts(text) {
  const day = toDay(text);
  return [DAYS[day.getDay()], `${day.getDate()} ${MONTHS[day.getMonth()]}`];
}

// "Thu 14 Jan"
export function formatDay(text) {
  return dayParts(text).join(' ');
}

// "Thu 14 Jan, 6:40 pm"
export function formatTime(text) {
  const time = new Date(text);
  const minutes = String(time.getMinutes()).padStart(2, '0');
  const half = time.getHours() < 12 ? 'am' : 'pm';
  return `${formatDay(text)}, ${time.getHours() % 12 || 12}:${minutes} ${half}`;
}

// "in 3 days", "today", "2 days ago"
export function relativeDay(text) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((toDay(text) - today) / (24 * 60 * 60 * 1000));

  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days === -1) return 'yesterday';
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

export function isPast(text) {
  const now = new Date();
  return toDay(text) < new Date(now.getFullYear(), now.getMonth(), now.getDate());
}
