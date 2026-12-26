import type { SupabaseClient } from '@supabase/supabase-js';
import type { Repository } from './repository';
import { schemas, type Row, type Table } from './types';

const PAGE = 1000; // límite de filas por consulta en Supabase

function check(error: { code?: string; message: string } | null) {
  if (!error) return;
  if (error.code === '23503') throw new Error('Ese registro está en uso. Quítalo de las recetas primero.');
  if (error.code === '23505') throw new Error('Ese registro ya existe.');
  throw new Error(`No se pudo completar la operación: ${error.message}`);
}

export function createSupabaseRepository(db: SupabaseClient): Repository {
  return {
    async list<T extends Table>(t: T) {
      const rows: unknown[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await db
          .from(t)
          .select('*')
          .order('id')
          .range(from, from + PAGE - 1);
        check(error);
        rows.push(...(data ?? []));
        if (!data || data.length < PAGE) break;
      }
      return schemas[t].array().parse(rows) as Row<T>[];
    },
    async insert(t, row) {
      check((await db.from(t).insert(row)).error);
    },
    async update(t, id, changes) {
      check(
        (
          await db
            .from(t)
            .update(changes as Record<string, unknown>)
            .eq('id', id)
        ).error,
      );
    },
    async remove(t, id) {
      check((await db.from(t).delete().eq('id', id)).error);
    },
  };
}
