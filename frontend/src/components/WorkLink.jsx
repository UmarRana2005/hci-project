import { ExternalLink } from 'lucide-react';

// A link to a student's work on another site.
export function WorkLink({ href }) {
  return (
    <p className="typed-text">
      <a href={href} target="_blank" rel="noopener noreferrer">
        {href}
      </a>
      <br />
      <span className="small soft">
        <ExternalLink size={14} aria-hidden="true" /> Opens in a new tab
      </span>
    </p>
  );
}
