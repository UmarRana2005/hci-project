import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { ChevronLeft } from 'lucide-react';

// The title of a screen. It moves the keyboard and screen reader to the new page.
export function PageTitle({ children, below, button }) {
  const heading = useRef(null);
  const text = String(children);

  useEffect(() => {
    document.title = `${text} – Takhti`;
  }, [text]);

  useEffect(() => {
    heading.current.focus({ preventScroll: true });
  }, []);

  return (
    <div className="page-title page-title-with-button">
      <div>
        <h1 ref={heading} tabIndex={-1}>
          {children}
        </h1>
        {below}
      </div>
      {button}
    </div>
  );
}

// parts: [{ label, to }]. The last part is this screen, so it is not a link.
export function Breadcrumb({ parts }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="breadcrumb">
        {parts.map((part) => (
          <li key={part.label}>
            {part.to ? <Link to={part.to}>{part.label}</Link> : <span aria-current="page">{part.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function BackLink({ to, name }) {
  return (
    <Link to={to} className="back-link">
      <ChevronLeft size={20} aria-hidden="true" />
      Back to {name}
    </Link>
  );
}
