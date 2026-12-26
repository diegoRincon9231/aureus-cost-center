import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('el esquema aísla los datos entre cuentas', async () => {
  const db = new PGlite();
  // Simulación mínima de lo que Supabase ya trae.
  await db.exec(`
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    create role authenticated;
    grant usage on schema auth to authenticated;
    insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
  `);
  await db.exec(readFileSync('supabase/schema.sql', 'utf8'));
  const as = async (u: string) => {
    await db.exec(`set role authenticated; set app.uid = '00000000-0000-0000-0000-00000000000${u}'`);
  };

  await as('a');
  await db.exec(
    `insert into chocolates (id, nombre, precio) values ('11111111-1111-1111-1111-111111111111', 'A', 7000)`,
  );
  await db.exec(`insert into ventas (chocolate_id, nombre, cantidad, precio, fecha, canal)
    values ('11111111-1111-1111-1111-111111111111', 'A', 1, 7000, '2026-12-01', 'Instagram')`);

  await as('b');
  expect((await db.query('select * from chocolates')).rows).toHaveLength(0);
  await expect(
    db.exec(`insert into ventas (chocolate_id, nombre, cantidad, precio, fecha, canal)
      values ('11111111-1111-1111-1111-111111111111', 'B', 1, 1, '2026-12-01', 'Instagram')`),
  ).rejects.toThrow();

  await as('a');
  await db.exec('delete from chocolates');
  expect((await db.query('select chocolate_id from ventas')).rows).toEqual([{ chocolate_id: null }]);
}, 30_000);
