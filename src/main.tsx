import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { getSession, onSessionChange } from './api';
import { AuthScreen } from './components/AuthScreen';
import { Cabinet } from './components/Cabinet';
import { Landing } from './components/Landing';
import { Support } from './components/Support';
import './styles.css';
import './site.css';

function CabinetApp() {
  const [session, setSession] = useState(getSession);
  useEffect(() => onSessionChange(setSession), []);
  useEffect(() => {
    document.title = 'Кабинет организатора — Tolqyn';
  }, []);

  // key by user so switching accounts resets all cabinet state
  return session ? <Cabinet key={session.userId} user={session} /> : <AuthScreen />;
}

function Root() {
  // Three pages, plain links between them: no router needed. Vercel serves index.html for every path.
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/cabinet' || path.startsWith('/cabinet/')) return <CabinetApp />;
  if (path === '/support') return <Support />;
  return <Landing />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
