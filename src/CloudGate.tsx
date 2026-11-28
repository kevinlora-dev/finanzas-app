import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import App from './App';
import { cloudConfigIncomplete, signInWithGoogle, supabase } from './cloud';
import { Login } from './components';
import { CloudLoading } from './CloudLoading';

export default function CloudGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(() => {
    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.slice(1));
    return query.has('error') || hash.has('error')
      ? 'No se completó el acceso con Google. Puedes intentarlo de nuevo.'
      : null;
  });

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    let receivedEvent = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, next) => {
      receivedEvent = true;
      if (alive) {
        setSession(next);
        setLoading(false);
        setPending(false);
      }
    });
    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!alive || receivedEvent) return;
        setSession(data.session);
        setLoading(false);
        if (sessionError) setError('No pudimos recuperar tu sesión. Vuelve a entrar con Google.');
      })
      .catch(() => {
        if (alive) {
          setLoading(false);
          setError('No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.');
        }
      });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  if (cloudConfigIncomplete)
    return (
      <CloudLoading error="La configuración de la cuenta está incompleta. No se han cambiado tus datos locales." />
    );
  if (!supabase) return <App />;
  if (loading) return <CloudLoading />;
  if (!session)
    return (
      <Login
        onLogin={() => undefined}
        cloud={{
          pending,
          error,
          onSignIn: async () => {
            setPending(true);
            setError(null);
            try {
              await signInWithGoogle();
            } catch (failure) {
              setError((failure as Error).message);
              setPending(false);
            }
          },
        }}
      />
    );
  return <App key={session.user.id} session={session} />;
}
