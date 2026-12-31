import { CircleAlert } from 'lucide-react';

// A label, an optional hint, the input, and an error message under it.
// unit is text beside a short input, such as "out of 20".
export function Field({ id, label, hint, error, unit, long, inputRef, ...inputProps }) {
  const describedBy = [hint && `${id}-hint`, unit && `${id}-unit`, error && `${id}-error`]
    .filter(Boolean)
    .join(' ');
  const Input = long ? 'textarea' : 'input';
  const input = (
    <Input
      id={id}
      ref={inputRef}
      aria-describedby={describedBy || undefined}
      aria-invalid={error ? true : undefined}
      {...inputProps}
    />
  );

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p className="field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {unit ? (
        <div className="field-with-unit">
          {input}
          <span id={`${id}-unit`}>{unit}</span>
        </div>
      ) : (
        input
      )}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          <CircleAlert size={20} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
