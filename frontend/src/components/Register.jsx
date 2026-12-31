import { formatDay, relativeDay } from '../dates.js';

// The register is a list with a date margin, one unbroken line and ruled rows.
// It is used on S2, S4, S6 and S7.
export function Register({ children }) {
  return <div className="register">{children}</div>;
}

export function RegisterGroup({ title, emptyText, children }) {
  const isEmpty = !children || children.length === 0;
  return (
    <section className="register-group">
      <h2 className="register-heading">{title}</h2>
      {isEmpty ? <p className="register-empty">{emptyText}</p> : <ul>{children}</ul>}
    </section>
  );
}

// dateMeaning is read by screen readers, for example "Due".
// children is what opens below the row (the students on S7).
export function RegisterRow({ date, dateMeaning, title, details, end, children }) {
  return (
    <li className="register-row">
      <div className="register-line">
        <p className="register-date">
          <span className="hidden-text">{dateMeaning} </span>
          <strong>{formatDay(date)}</strong>
          <span className="soft">{relativeDay(date)}</span>
        </p>
        <div className="register-main">
          <p className="title">{title}</p>
          <p className="small soft">{details}</p>
        </div>
        <div className="register-end">{end}</div>
      </div>
      {children}
    </li>
  );
}
