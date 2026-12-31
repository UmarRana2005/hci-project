import { useEffect, useId, useRef } from 'react';

// Uses the browser's own <dialog>, which keeps the keyboard inside it.
// onCancel runs when the user presses Escape.
export function Dialog({ title, onCancel, children }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const before = document.activeElement;
    const element = dialog.current;
    element.showModal();
    return () => {
      element.close();
      before?.focus(); // back to the button that opened the dialog
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (event.target === dialog.current) onCancel();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}
