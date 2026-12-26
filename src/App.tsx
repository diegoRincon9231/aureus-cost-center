import { createBrowserRouter, Navigate } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Layout } from './components/Layout';
import { LoginPage } from './features/auth/LoginPage';
import { ChocolatesPage } from './features/chocolates/ChocolatesPage';
import { IngredientesPage } from './features/ingredientes/IngredientesPage';
import { PasivosPage } from './features/pasivos/PasivosPage';
import { ResumenPage } from './features/resumen/ResumenPage';
import { VentasPage } from './features/ventas/VentasPage';

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <Layout />,
    children: [
      { path: '/', element: <ResumenPage /> },
      { path: '/ventas', element: <VentasPage /> },
      { path: '/chocolates', element: <ChocolatesPage /> },
      { path: '/ingredientes', element: <IngredientesPage /> },
      { path: '/pasivos', element: <PasivosPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

export const App = () => <RouterProvider router={router} />;
