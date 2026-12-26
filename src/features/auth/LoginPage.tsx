import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { Coin } from '../../components/Coin';
import { useAuth } from './useAuth';

export function LoginPage() {
  const { signedIn, signIn, demo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  if (signedIn) return <Navigate to="/" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await signIn(email, password);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section id="login">
      <div className="mint">
        <Coin />
      </div>
      <div className="enter">
        <form onSubmit={submit}>
          <h1>Aureus</h1>
          <p className="soft">Ventas, recetas y cuentas de la chocolatería.</p>
          <label>
            Correo
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && (
            <p className="bad small" role="alert">
              {error}
            </p>
          )}
          <button className="main">Entrar</button>
          {demo && (
            <p className="small soft">Modo demostración: la clave no se verifica. No uses una real.</p>
          )}
        </form>
      </div>
    </section>
  );
}
