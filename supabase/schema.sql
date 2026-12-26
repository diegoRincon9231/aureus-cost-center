-- Ejecutar una vez en Supabase > SQL Editor.
create table ingredientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) > 0),
  precio numeric(12,2) not null check (precio > 0),
  gramos numeric(12,2) not null check (gramos > 0),
  unique (id, user_id)
);

create table chocolates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) > 0),
  precio numeric(12,2) not null check (precio > 0),
  rinde integer not null default 1 check (rinde > 0),
  otros numeric(12,2) not null default 0 check (otros >= 0),
  unique (id, user_id)
);

-- Las llaves compuestas impiden enlazar filas de otra cuenta.
create table receta_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  chocolate_id uuid not null,
  ingrediente_id uuid not null,
  gramos numeric(12,2) not null check (gramos > 0),
  unique (chocolate_id, ingrediente_id),
  foreign key (chocolate_id, user_id) references chocolates (id, user_id) on delete cascade,
  foreign key (ingrediente_id, user_id) references ingredientes (id, user_id)
);

create table ventas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  chocolate_id uuid,
  nombre text not null,               -- copia del nombre: el historial sobrevive al catálogo
  cantidad integer not null check (cantidad > 0),
  precio numeric(12,2) not null check (precio > 0),
  costo_unitario numeric(12,2),       -- costo al momento de vender
  fecha date not null,
  canal text not null,
  foreign key (chocolate_id, user_id) references chocolates (id, user_id) on delete set null (chocolate_id)
);
create index ventas_fecha_idx on ventas (user_id, fecha);

create table pasivos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) > 0),
  tipo text not null,
  monto numeric(12,2) not null check (monto > 0),
  vence date not null,
  pagado boolean not null default false
);

-- Seguridad por fila: cada cuenta solo ve y modifica lo suyo.
do $$
declare t text;
begin
  foreach t in array array['ingredientes','chocolates','receta_items','ventas','pasivos'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy propio on %I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
  end loop;
end $$;
