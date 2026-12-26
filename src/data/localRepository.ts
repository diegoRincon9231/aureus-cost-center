import type { Repository } from './repository';
import { schemas, type Row, type Table } from './types';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** Modo demostración: guarda en el navegador y replica las reglas de la base de datos. */
export function createLocalRepository(store: Store): Repository {
  const read = <T extends Table>(t: T): Row<T>[] => {
    const raw: unknown = JSON.parse(store.getItem(`aureus:${t}`) ?? '[]');
    return schemas[t].array().parse(raw) as Row<T>[];
  };
  const write = <T extends Table>(t: T, rows: Row<T>[]) => store.setItem(`aureus:${t}`, JSON.stringify(rows));

  return {
    async list(t) {
      return read(t);
    },
    async insert(t, row) {
      write(t, [...read(t), row]);
    },
    async update(t, id, changes) {
      write(
        t,
        read(t).map((r) => (r.id === id ? { ...r, ...changes } : r)),
      );
    },
    async remove(t, id) {
      if (t === 'ingredientes' && read('receta_items').some((r) => r.ingrediente_id === id)) {
        throw new Error('Ese ingrediente está en una receta. Quítalo de la receta primero.');
      }
      if (t === 'chocolates') {
        write(
          'receta_items',
          read('receta_items').filter((r) => r.chocolate_id !== id),
        );
        write(
          'ventas',
          read('ventas').map((v) => (v.chocolate_id === id ? { ...v, chocolate_id: null } : v)),
        );
      }
      write(
        t,
        read(t).filter((r) => r.id !== id),
      );
    },
  };
}
