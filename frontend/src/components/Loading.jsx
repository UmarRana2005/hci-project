import { useEffect, useState } from 'react';
import { ErrorMessage } from './Message.jsx';
import { PageTitle } from './Page.jsx';
import { PageNotFound } from './PageNotFound.jsx';

// Shows the right thing for each loading state:
// grey rows, an error with Try again, "Page not found", or the screen itself.
export function Loaded({ load, title, shape, children }) {
  if (load.state === 'ready') return children(load.data);
  if (load.state === 'notFound') return <PageNotFound />;
  if (load.state === 'error') return <LoadError title={title} tryAgain={load.tryAgain} />;
  return <GreyRows shape={shape} />;
}

export function LoadError({ title, tryAgain }) {
  return (
    <>
      <PageTitle>{title}</PageTitle>
      <ErrorMessage tryAgain={tryAgain}>
        The connection was lost. Check your internet, then try again.
      </ErrorMessage>
    </>
  );
}

// shape is 'register', 'courses' or 'panel', like the screen that is loading.
function GreyRows({ shape }) {
  const [show, setShow] = useState(false);

  // A short wait shows nothing. Grey rows that flash for a moment are distracting.
  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 200);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;
  return (
    <div role="status">
      <span className="hidden-text">Loading</span>
      <span className="grey grey-title" />
      {shape === 'register' && (
        <div className="register">
          {[1, 2, 3, 4].map((row) => (
            <div className="register-row register-line" key={row}>
              <div className="register-date">
                <span className="grey" />
              </div>
              <div className="register-main">
                <span className="grey" style={{ width: '60%' }} />
              </div>
            </div>
          ))}
        </div>
      )}
      {shape === 'courses' && (
        <div className="course-list">
          {[1, 2, 3].map((row) => (
            <div className="register-main" key={row}>
              <span className="grey" style={{ width: '40%', margin: '16px 0' }} />
            </div>
          ))}
        </div>
      )}
      {shape === 'panel' && (
        <>
          <span className="grey" style={{ width: '80%' }} />
          <span className="grey grey-panel" />
        </>
      )}
    </div>
  );
}
