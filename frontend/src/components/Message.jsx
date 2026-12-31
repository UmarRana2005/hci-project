import { CircleAlert, CircleCheck } from 'lucide-react';

// role="alert" makes a screen reader read the message at once.
export function ErrorMessage({ children, tryAgain }) {
  return (
    <div className="message message-error" role="alert">
      <CircleAlert size={20} aria-hidden="true" />
      <div>
        <p>{children}</p>
        {tryAgain && (
          <button type="button" className="button" onClick={tryAgain}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

// The box is always on the page, so that a screen reader notices when text appears in it.
export function DoneMessage({ children }) {
  return (
    <div role="status">
      {children && (
        <div className="message message-done">
          <CircleCheck size={20} aria-hidden="true" />
          <p>{children}</p>
        </div>
      )}
    </div>
  );
}
