// Every request to the back end goes through send().
// When something fails it throws an ApiError, so each screen can react.

export class ApiError extends Error {
  // kind is 'connection', 'signedOut', 'notFound' or 'refused'
  constructor(kind, message, field = null) {
    super(message);
    this.kind = kind;
    this.field = field; // the field that the message belongs to, if there is one
  }
}

const LOST = 'The connection was lost.';

// ---------- Development-only switches ----------
// Add one to any address to show a state:
//   ?demo=slow          every request takes 2.5 seconds
//   ?demo=offline       nothing can be loaded or saved
//   ?demo=offline-save  pages load, the first save fails, Try again works

let firstSaveFailed = false;

async function applyDemoSwitch(path, isSave) {
  // /me decides who is signed in. It always works, so the top bar can be shown.
  if (!import.meta.env.DEV || path === '/me') return;

  const demo = new URLSearchParams(window.location.search).get('demo');
  if (demo === 'slow') {
    await new Promise((resolve) => setTimeout(resolve, 2500));
  }
  if (demo === 'offline') {
    throw new ApiError('connection', LOST);
  }
  if (demo === 'offline-save' && isSave && !firstSaveFailed) {
    firstSaveFailed = true;
    throw new ApiError('connection', LOST);
  }
}

// ---------- Requests ----------

export async function send(method, path, body) {
  await applyDemoSwitch(path, method !== 'GET');

  let response;
  let data;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    data = await response.json();
  } catch {
    // No answer, or an answer that did not come from the back end.
    throw new ApiError('connection', LOST);
  }

  if (response.ok) return data;
  if (response.status >= 500) throw new ApiError('connection', LOST);

  const message = data.detail?.message ?? 'This could not be saved. Check the details and try again.';
  if (response.status === 401) throw new ApiError('signedOut', message);
  // Forbidden and missing pages look the same to the user.
  if (response.status === 403 || response.status === 404) throw new ApiError('notFound', message);
  throw new ApiError('refused', message, data.detail?.field);
}
