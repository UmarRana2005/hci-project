import { createContext, useContext, useEffect, useState } from 'react';
import { send } from './api.js';

// Who is signed in. Every screen can ask with useUser().
const UserContext = createContext(null);

export function useUser() {
  return useContext(UserContext);
}

export function homeOf(user) {
  return user.role === 'teacher'
    ? { path: '/teaching', name: 'To mark' }
    : { path: '/my-work', name: 'My work' };
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [state, setState] = useState('checking'); // 'checking', 'ready' or 'offline'

  async function checkWhoIsSignedIn() {
    setState('checking');
    try {
      setUser(await send('GET', '/me'));
      setState('ready');
    } catch (error) {
      setUser(null);
      setState(error.kind === 'connection' ? 'offline' : 'ready');
    }
  }

  useEffect(() => {
    checkWhoIsSignedIn();
  }, []);

  return (
    <UserContext value={{ user, setUser, state, checkAgain: checkWhoIsSignedIn }}>{children}</UserContext>
  );
}
