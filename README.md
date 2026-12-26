# Aureus: ventas y costos

React 19 + TypeScript (estricto) + Vite, React Router, TanStack Query, Zod y Supabase.

## Desarrollo
```bash
npm ci
npm run dev      # http://localhost:5173
npm run check    # lint, tipos, pruebas y build
```
Sin variables de entorno corre en **modo demostración**: login sin verificación y datos en el navegador.

## Conectar Supabase
1. Crea un proyecto y ejecuta `supabase/schema.sql` en el SQL Editor.
2. En Authentication, desactiva el registro público y crea tu usuario.
3. Copia `.env.example` a `.env.local` y pon la URL y la clave anon/publishable.

## Vercel
Importa el repo (Framework: **Vite**) y agrega las dos variables `VITE_SUPABASE_*` en
Settings > Environment Variables antes de desplegar. Si las cambias, vuelve a desplegar.

## Estructura
```
src/data        tipos y validación (Zod), repositorio local y Supabase, hooks
src/lib         cálculos y formatos (sin React, con pruebas)
src/features    una carpeta por sección
src/components  piezas compartidas
supabase        esquema y seguridad por fila
```
