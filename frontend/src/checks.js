// Checks made in the browser before anything is sent. The back end checks again.

// The same rule is in backend/app/student_routes.py.
const LINK_RULE = /^https?:\/\/[^\s/?#]+\.[^\s/?#]+\S*$/i;

export function checkLink(text) {
  const link = text.trim();
  if (!link) return 'Paste the link to your work, then submit again.';
  if (LINK_RULE.test(link)) return null;
  if (!/^https?:\/\//i.test(link)) {
    return 'This link does not start with http:// or https://. Copy the full link and paste it again.';
  }
  return 'This link is not complete. Copy the full link and paste it again.';
}

function isWholeNumber(text) {
  return /^\d+$/.test(String(text).trim());
}

export function checkMark(text, total) {
  if (isWholeNumber(text) && Number(text) <= total) return null;
  return `Enter a whole number from 0 to ${total}.`;
}

export function checkTotalMarks(text) {
  if (isWholeNumber(text) && Number(text) >= 1 && Number(text) <= 1000) return null;
  return 'Enter a whole number from 1 to 1000.';
}
