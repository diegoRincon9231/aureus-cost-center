import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from '../../data/client';
import { AuthContext, type Auth } from './useAuth';

const KEY = 'aureus:demo-session';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queries = useQueryClient();
  const [signedIn, setSignedIn] = useState(() => !supabase && sessionStorage.getItem(KEY) === '1');
  const [loading, setLoading] = useState(!!supabase);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session);
      setLoading(false);
      if (!session) queries.clear(); // no dejar datos en memoria al salir
    });
    return () => data.subscription.unsubscribe();
  }, [queries]);

  const value = useMemo<Auth>(
    () => ({
      signedIn,
      loading,
      demo: !supabase,
      async signIn(email, password) {
        if (supabase) {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw new Error('Correo o contraseña incorrectos.');
          return;
        }
        sessionStorage.setItem(KEY, '1');
        setSignedIn(true);
      },
      async signOut() {
        if (supabase) await supabase.auth.signOut();
        else {
          sessionStorage.removeItem(KEY);
          setSignedIn(false);
        }
      },
    }),
    [signedIn, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
