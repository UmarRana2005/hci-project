import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Outlet, ScrollRestoration, useLocation, useMatch, useOutletContext } from 'react-router';
import { BookOpen, CheckSquare, ChevronDown, ClipboardList, LogOut } from 'lucide-react';
import { send } from '../api.js';
import { avatarFor } from '../lib/media.js';
import { homeOf, useUser } from '../user.jsx';
import { LoadError } from './Loading.jsx';
import { PageNotFound } from './PageNotFound.jsx';

// S8 tells the top bar which course it belongs to, so that the right tab is lit.
export function Layout() {
  const { user, state, checkAgain } = useUser();
  const location = useLocation();
  const [courseOfSubmission, setCourseOfSubmission] = useState(null);

  if (state === 'checking') return null;
  if (state === 'offline') {
    return (
      <main className="content">
        <LoadError title="Takhti" tryAgain={checkAgain} />
      </main>
    );
  }
  if (!user) return <Navigate to="/sign-in" replace state={{ wanted: location }} />;

  return (
    <>
      <a className="skip-link" href="#main" onClick={skipToMain}>
        Skip to main content
      </a>
      <header className="top-bar">
        <div className="top-bar-inside">
          <Link to={homeOf(user).path} className="brand-mark">
            <img src="/images/takhti_logo_cutout.png" alt="Takhti" className="brand-logo" />
          </Link>
          <Tabs user={user} courseOfSubmission={courseOfSubmission} />
          <AccountMenu user={user} />
        </div>
      </header>
      <main id="main" className="content" tabIndex={-1}>
        <Outlet context={{ setCourseOfSubmission }} />
      </main>
      <ScrollRestoration />
    </>
  );
}

// Moves the keyboard without changing the address, so the Back link keeps working.
function skipToMain(event) {
  event.preventDefault();
  document.getElementById('main').focus();
}

function Tabs({ user, courseOfSubmission }) {
  const { pathname } = useLocation();
  const onSubmission = useMatch('/teaching/submissions/:submissionId');

  let tabs;
  if (user.role === 'student') {
    tabs = [
      { to: '/my-work', label: 'My work', icon: ClipboardList, on: pathname === '/my-work' },
      {
        to: '/courses',
        label: 'Courses',
        icon: BookOpen,
        on: pathname.startsWith('/courses') || pathname.startsWith('/assignments'), // S3, S4, S5
      },
    ];
  } else {
    tabs = [
      { to: '/teaching', label: 'To mark', icon: CheckSquare, on: pathname === '/teaching' },
      ...user.courses.map((course) => ({
        to: `/teaching/courses/${course.id}`,
        label: course.title,
        icon: BookOpen,
        on:
          pathname === `/teaching/courses/${course.id}` ||
          (onSubmission !== null && courseOfSubmission === course.id),
      })),
    ];
  }

  return (
    <nav className="tabs" aria-label="Main">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <Link key={tab.to} to={tab.to} className="tab" aria-current={tab.on ? 'page' : undefined}>
            <Icon size={17} aria-hidden="true" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

function AccountMenu({ user }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const button = useRef(null);

  // Close the menu when the user clicks or moves the keyboard somewhere else.
  useEffect(() => {
    if (!open) return;
    function closeIfOutside(event) {
      if (!box.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeIfOutside);
    document.addEventListener('focusin', closeIfOutside);
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside);
      document.removeEventListener('focusin', closeIfOutside);
    };
  }, [open]);

  function closeOnEscape(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      button.current.focus();
    }
  }

  return (
    <div className="account" ref={box} onKeyDown={closeOnEscape}>
      <button
        ref={button}
        type="button"
        className="button button-quiet"
        aria-expanded={open}
        aria-controls="account-menu"
        onClick={() => setOpen(!open)}
      >
        <img src={avatarFor(user.name)} alt="" className="avatar-sm" aria-hidden="true" />
        <span>
          {user.name}, {user.role}
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div className="account-menu" id="account-menu">
          <Link to="/sign-out" onClick={() => setOpen(false)}>
            <LogOut size={16} aria-hidden="true" />
            Sign out
          </Link>
        </div>
      )}
    </div>
  );
}

// A student who opens a teacher address (or the other way round) sees "Page not found".
export function OnlyFor({ role }) {
  const { user } = useUser();
  const context = useOutletContext(); // passed on from Layout to the screens
  return user.role === role ? <Outlet context={context} /> : <PageNotFound />;
}

// The address "/" has no screen of its own.
export function GoHome() {
  const { user, state } = useUser();
  if (state === 'checking') return null;
  return <Navigate to={user ? homeOf(user).path : '/sign-in'} replace />;
}

// Signing out is its own address, so that S5 and S8 can ask about unsaved text first.
export function SignOut() {
  const { setUser } = useUser();
  const [state, setState] = useState('working'); // 'working', 'done' or 'failed'

  async function signOut() {
    setState('working');
    try {
      await send('POST', '/sign-out');
      setUser(null);
      setState('done');
    } catch {
      setState('failed');
    }
  }

  useEffect(() => {
    signOut();
  }, []);

  if (state === 'done') return <Navigate to="/sign-in" replace />;
  if (state === 'failed') {
    return (
      <main className="content">
        <LoadError title="You are still signed in" tryAgain={signOut} />
      </main>
    );
  }
  return null;
}
