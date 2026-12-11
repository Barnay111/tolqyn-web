import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { getSession, onSessionChange } from './api';
import { AuthScreen } from './components/AuthScreen';
import { Cabinet } from './components/Cabinet';
import './styles.css';

function App() {
  const [session, setSession] = useState(getSession);
  useEffect(() => onSessionChange(setSession), []);

  // key by user so switching accounts resets all cabinet state
  return session ? <Cabinet key={session.userId} user={session} /> : <AuthScreen />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
