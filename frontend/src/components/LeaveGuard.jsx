import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { Dialog } from './Dialog.jsx';

export function UnsavedDialog({ onKeep, onDiscard }) {
  return (
    <Dialog title="Discard what you typed?" onCancel={onKeep}>
      <p>It has not been saved yet.</p>
      <div className="button-row">
        <button type="button" className="button button-main" onClick={onKeep}>
          Keep editing
        </button>
        <button type="button" className="button" onClick={onDiscard}>
          Discard
        </button>
      </div>
    </Dialog>
  );
}

// Put this on a screen with a form. It asks before unsaved text is lost.
export function LeaveGuard({ unsaved }) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      unsaved &&
      currentLocation.pathname !== nextLocation.pathname &&
      !nextLocation.state?.saved, // we are leaving because the form was just saved
  );

  // The browser shows its own question on refresh or when the tab is closed.
  useEffect(() => {
    if (!unsaved) return;
    const ask = (event) => event.preventDefault();
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [unsaved]);

  if (blocker.state !== 'blocked') return null;
  return <UnsavedDialog onKeep={() => blocker.reset()} onDiscard={() => blocker.proceed()} />;
}
