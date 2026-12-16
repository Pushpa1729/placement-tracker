import { useEffect, useRef } from 'react';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleButton({ onCredential, onError }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let tries = 0;
    // the Google script loads async, so wait until window.google exists
    const timer = setInterval(() => {
      if (window.google?.accounts?.id) {
        clearInterval(timer);
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (res) => onCredential(res.credential),
        });
        window.google.accounts.id.renderButton(ref.current, {
          theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: 340,
        });
      } else if (++tries > 50) {
        clearInterval(timer);
        onError('Could not load Google sign-in. Check your internet connection.');
      }
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!CLIENT_ID) {
    return <p className="muted small">Google sign-in is off. Add VITE_GOOGLE_CLIENT_ID in client/.env to turn it on.</p>;
  }
  return <div ref={ref} className="g-btn" />;
}
