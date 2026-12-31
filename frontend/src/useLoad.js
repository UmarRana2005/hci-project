import { useCallback, useEffect, useState } from 'react';
import { send } from './api.js';
import { useUser } from './user.jsx';

// Loads the data for one screen.
// state is 'loading', 'ready', 'notFound' or 'error'.
export function useLoad(path) {
  const { setUser } = useUser();
  const [result, setResult] = useState({ state: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true; // turns false if the user leaves before the answer comes
    setResult({ state: 'loading', data: null });

    send('GET', path)
      .then((data) => current && setResult({ state: 'ready', data }))
      .catch((error) => {
        if (!current) return;
        if (error.kind === 'signedOut') setUser(null); // the user is sent to S1
        else setResult({ state: error.kind === 'notFound' ? 'notFound' : 'error', data: null });
      });

    return () => {
      current = false;
    };
  }, [path, attempt, setUser]);

  const tryAgain = useCallback(() => setAttempt((number) => number + 1), []);
  const setData = useCallback((data) => setResult({ state: 'ready', data }), []);
  return { ...result, tryAgain, setData };
}
