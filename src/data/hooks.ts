import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { repository } from './client';
import type { Row, Table } from './types';

export const useRows = <T extends Table>(table: T) =>
  useQuery({ queryKey: [table], queryFn: () => repository.list(table) });

type Change<T extends Table> =
  | { type: 'insert'; row: Row<T> }
  | { type: 'update'; id: string; changes: Partial<Row<T>> }
  | { type: 'remove'; id: string };

export function useChange<T extends Table>(table: T) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (c: Change<T>) => {
      if (c.type === 'insert') return repository.insert(table, c.row);
      if (c.type === 'update') return repository.update(table, c.id, c.changes);
      return repository.remove(table, c.id);
    },
    // Borrar un chocolate también cambia recetas y ventas.
    onSuccess: () => client.invalidateQueries(),
  });
}
