import { useState } from 'react';
import AuthForm from './components/AuthForm.jsx';
import Dashboard from './components/Dashboard.jsx';
import { useTheme } from './theme.js';

export default function App() {
  const [themeMode, setThemeMode] = useTheme();
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  });

  const handleAuth = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return user ? (
    <Dashboard user={user} onLogout={logout} themeMode={themeMode} onThemeChange={setThemeMode} />
  ) : (
    <AuthForm onAuth={handleAuth} themeMode={themeMode} onThemeChange={setThemeMode} />
  );
}
