import { useState } from 'react';
import { login, register, googleLogin } from '../api.js';
import GoogleButton from './GoogleButton.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function AuthForm({ onAuth, themeMode, onThemeChange }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const run = async (fn) => {
    setError('');
    try {
      setBusy(true);
      onAuth(await fn());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    run(() => (mode === 'login' ? login(form) : register(form)));
  };

  const isLogin = mode === 'login';

  return (
    <div className="auth-wrap">
      <aside className="auth-brand">
        <div className="logo">PT</div>
        <h1>Never miss a placement deadline again.</h1>
        <p>Track every company, round and reminder in one clean dashboard.</p>
        <div className="mock" aria-hidden="true">
          <div className="chip c1"><i className="dot s-Interview" />Zoho · Interview</div>
          <div className="chip c2"><i className="dot s-Applied" />Freshworks · Applied</div>
          <div className="chip c3 warn">Apply to TCS – deadline in 2 days</div>
          <div className="chip c4"><i className="dot s-Offer" />Offer received</div>
        </div>
      </aside>

      <main className="auth-side">
        <div className="auth-top"><ThemeToggle mode={themeMode} onChange={onThemeChange} /></div>
        <form onSubmit={submit} className="auth-card">
          <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
          <p className="muted">{isLogin ? 'Log in to see your applications.' : 'It takes less than a minute.'}</p>

          <GoogleButton onCredential={(c) => run(() => googleLogin(c))} onError={setError} />
          <div className="divider">or use email</div>

          {!isLogin && (
            <label>Full name
              <input name="name" value={form.name} onChange={change} autoComplete="name" placeholder="Pushpa S" />
            </label>
          )}
          <label>Email
            <input name="email" type="email" value={form.email} onChange={change} autoComplete="email" placeholder="you@college.edu" />
          </label>
          <label>Password
            <input name="password" type="password" value={form.password} onChange={change}
              autoComplete={isLogin ? 'current-password' : 'new-password'} placeholder="At least 6 characters" />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="big" disabled={busy}>
            {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
          </button>
          <button type="button" className="link"
            onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); }}>
            {isLogin ? 'New here? Create an account' : 'Already registered? Log in'}
          </button>
        </form>
      </main>
    </div>
  );
}
