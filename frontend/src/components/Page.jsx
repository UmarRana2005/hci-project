import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { ChevronLeft } from 'lucide-react';

// The title of a screen. After a move inside the site it takes the focus, so that
// a screen reader starts reading at the new page and not where the old link was.
export function PageTitle({ children, below, button }) {
  const heading = useRef(null);
  const isFirstPage = useLocation().key === 'default'; // the site was just opened
  const text = String(children);

  useEffect(() => {
    document.title = `${text} – Takhti`;
  }, [text]);

  useEffect(() => {
    if (!isFirstPage) heading.current.focus({ preventScroll: true });
  }, [isFirstPage]);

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
