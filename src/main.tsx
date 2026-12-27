import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { getSession, onSessionChange } from './api';
import { AuthScreen } from './components/AuthScreen';
import { AdminCabinet } from './components/AdminCabinet';
import { Cabinet } from './components/Cabinet';
import { Landing } from './components/Landing';
import { Support } from './components/Support';
import './styles.css';
import './site.css';
import { useCT } from './cabinetTexts';

function CabinetApp() {
  const [session, setSession] = useState(getSession);
  useEffect(() => onSessionChange(setSession), []);
  const isAdmin = session?.roles.includes('ROLE_ADMIN') ?? false;
  const T = useCT();
  useEffect(() => {
    document.title = `${isAdmin ? T.adminPanel : T.organizerCabinet} — Tolqyn`;
  }, [isAdmin, T]);

  // key by user so switching accounts resets all cabinet state
  if (!session) return <AuthScreen />;
  return isAdmin ? <AdminCabinet key={session.userId} user={session} /> : <Cabinet key={session.userId} user={session} />;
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
