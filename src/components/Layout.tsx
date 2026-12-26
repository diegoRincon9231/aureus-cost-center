import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { Navigate, NavLink, Outlet } from 'react-router';
import { useAuth } from '../features/auth/useAuth';

const links = [
  ['/', 'Resumen'],
  ['/ventas', 'Ventas'],
  ['/chocolates', 'Chocolates'],
  ['/ingredientes', 'Ingredientes'],
  ['/pasivos', 'Pasivos'],
] as const;

/** Primer error de lectura o escritura, para mostrarlo arriba. */
function useDataError() {
  const client = useQueryClient();
  const read = () =>
    client
      .getQueryCache()
      .getAll()
      .find((q) => q.state.status === 'error')?.state.error?.message ??
    client.getMutationCache().getAll().at(-1)?.state.error?.message ??
    '';
  return useSyncExternalStore((notify) => {
    const a = client.getQueryCache().subscribe(notify);
    const b = client.getMutationCache().subscribe(notify);
    return () => (a(), b());
  }, read);
}

export function Layout() {
  const { signedIn, loading, demo, signOut } = useAuth();
  const error = useDataError();
  const fetching = useIsFetching();
  if (loading) return <p className="wrap empty">Cargando…</p>;
  if (!signedIn) return <Navigate to="/login" replace />;

  return (
    <div className="app" aria-busy={fetching > 0}>
      <header>
        <div className="wrap">
          <span className="logo">Aureus</span>
          <nav aria-label="Secciones">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} end>
                {label}
              </NavLink>
            ))}
          </nav>
          <button className="link" onClick={() => void signOut()}>
            Salir
          </button>
        </div>
      </header>
      {(error || demo) && (
        <div id="note" role={error ? 'alert' : undefined}>
          <div className="wrap">
            {error || 'Modo demostración: los datos se guardan solo en este navegador.'}
          </div>
        </div>
      )}
      <main id="main">
        <Outlet />
      </main>
    </div>
  );
}
