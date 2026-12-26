import { useState, type FormEvent } from 'react';
import { api, ApiError } from '../api';

export function AuthScreen() {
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
        setError('Сервер недоступен. Проверьте интернет и попробуйте ещё раз.');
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
            <div className="muted small">Кабинет организатора</div>
          </div>
        </a>

        <div className="segmented">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>
            Вход
          </button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>
            Регистрация
          </button>
        </div>

        {mode === 'register' && (
          <label className="field">
            <span>Имя и фамилия</span>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={150} autoComplete="name" />
          </label>
        )}
        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label className="field">
          <span>Пароль</span>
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
              Я принимаю <a href="/legal/terms.html" target="_blank" rel="noreferrer">Пользовательское соглашение</a> и даю
              согласие на обработку персональных данных согласно{' '}
              <a href="/legal/privacy.html" target="_blank" rel="noreferrer">Политике конфиденциальности</a>
            </span>
          </label>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}
        </button>

        {mode === 'register' && (
          <p className="muted small">
            После регистрации подайте заявку на организацию. Публиковать мероприятия можно после её проверки модератором.
          </p>
        )}
      </form>
      <a className="auth-back muted small" href="/">← На главную</a>
    </div>
  );
}
