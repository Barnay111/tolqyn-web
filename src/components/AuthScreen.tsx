import { useState, type FormEvent } from 'react';
import { api, ApiError } from '../api';
import { useCT } from '../cabinetTexts';
import { legalHref, useLang } from '../i18n';
import { LINKS } from '../site';
import { LanguageSelect } from './LanguageSelect';

export function AuthScreen() {
  const T = useCT();
  const A = T.auth;
  const lang = useLang();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function switchMode(next: 'login' | 'register') {
    setMode(next);
    setError(null); // an error from the other tab no longer applies
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === 'login') await api.login(email.trim(), password);
      else await api.register(fullName.trim(), email.trim(), password);
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldMsgs = Object.values(err.fieldErrors);
        setError(fieldMsgs.length ? fieldMsgs.join('. ') : err.message);
      } else {
        setError(T.serverDown);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={onSubmit}>
        <a className="brand" href="/">
          <img className="brand-mark" src="/logo.png" alt="" />
          <div>
            <div className="brand-name">Tolqyn</div>
            <div className="muted small">{T.organizerCabinet}</div>
          </div>
        </a>

        <div className="segmented">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>
            {A.login}
          </button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>
            {A.register}
          </button>
        </div>

        {mode === 'register' && (
          <label className="field">
            <span>{A.fullName}</span>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={150} autoComplete="name" />
          </label>
        )}
        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label className="field">
          <span>{A.password}</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={mode === 'register' ? 6 : undefined}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </label>

        {mode === 'register' && (
          <label className="muted small" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <input type="checkbox" required style={{ marginTop: 3 }} />
            <span>
              {A.accept1}
              <a href={legalHref(LINKS.terms, lang)} target="_blank" rel="noreferrer">{A.terms}</a>
              {A.accept2}
              <a href={legalHref(LINKS.privacy, lang)} target="_blank" rel="noreferrer">{A.privacyPolicy}</a>
            </span>
          </label>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? A.wait : mode === 'login' ? A.doLogin : A.createAccount}
        </button>

        {mode === 'register' && (
          <p className="muted small">
            {A.afterRegister}
          </p>
        )}
      </form>
      <div className="auth-foot">
        <a className="auth-back muted small" href="/">{A.toHome}</a>
        <LanguageSelect />
      </div>
    </div>
  );
}
