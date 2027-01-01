import { useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { send } from '../api.js';
import { Field } from '../components/Field.jsx';
import { ErrorMessage } from '../components/Message.jsx';
import { PageTitle } from '../components/Page.jsx';
import { Button } from '../components/ui/Button.jsx';
import { homeOf, useUser } from '../user.jsx';

const DEMO_PASSWORD = 'takhti123';
const DEMO_ACCOUNTS = [
  { label: 'Zoya Anjum, student', email: 'zoya.anjum@takhti.example' },
  { label: 'Taha Javed, new student', email: 'taha.javed@takhti.example' },
  { label: 'Farhana Siddiqui, teacher', email: 'farhana.siddiqui@takhti.example' },
  { label: 'Waqas Mirza, teacher', email: 'waqas.mirza@takhti.example' },
];

// S1 Sign in (F1)
export function S1SignIn() {
  const { user, setUser, state } = useUser();
  const wanted = useLocation().state?.wanted; // the page a signed-out user tried to open
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const signInButton = useRef(null);

  if (state === 'checking') return null;
  if (user) {
    return wanted ? (
      <Navigate to={wanted} state={wanted.state} replace />
    ) : (
      <Navigate to={homeOf(user).path} replace />
    );
  }

  async function signIn(event) {
    event?.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) {
      setError({ kind: 'refused', message: 'Enter your email and your password, then sign in.' });
      return;
    }

    setBusy(true);
    setError(null);
    try {
      setUser(await send('POST', '/sign-in', { email, password }));
    } catch (problem) {
      setError(problem);
      // The email stays. Only a wrong password has to be typed again.
      if (problem.kind === 'refused') setPassword('');
    }
    setBusy(false);
  }

  function fillIn(account) {
    setEmail(account.email);
    setPassword(DEMO_PASSWORD);
    setError(null);
    signInButton.current.focus();
  }

  return (
    <div className="sign-in-page">
      <main className="sign-in-frame">
        <div className="sign-in-split">
          <aside className="sign-in-visual">
            <img src="/images/takhti_logo_cutout.png" alt="Takhti" className="sign-in-logo" />
            <div className="sign-in-visual-copy">
              <h2>Learning Management System</h2>
              <p>Track assignments, submit work links, and grade submissions in one clean register.</p>
            </div>
            <img
              src="/images/login_page.png"
              alt="Students and a teacher collaborating around an online learning board"
              className="sign-in-illustration"
            />
          </aside>

          <section className="sign-in-form-pane">
            <PageTitle below={<p className="soft">Sign in with your email and password to continue.</p>}>
              Sign in
            </PageTitle>
            <form onSubmit={signIn} noValidate>
              <Field
                id="email"
                label="Email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Field
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              {error?.kind === 'connection' && (
                <ErrorMessage tryAgain={signIn}>
                  The connection was lost. Your email and password are still here.
                </ErrorMessage>
              )}
              {error && error.kind !== 'connection' && <ErrorMessage>{error.message}</ErrorMessage>}
              <div className="button-row">
                <Button ref={signInButton} type="submit" variant="main" className="w-full">
                  {busy ? 'Signing in…' : 'Sign in'}
                </Button>
              </div>
            </form>

            <section className="demo-accounts">
              <h2>Demo accounts</h2>
              <p className="soft small">Choose one to fill in the email and password.</p>
              <ul>
                {DEMO_ACCOUNTS.map((account) => (
                  <li key={account.email}>
                    <Button type="button" variant="quiet" onClick={() => fillIn(account)}>
                      {account.label}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          </section>
        </div>
      </main>
    </div>
  );
}
