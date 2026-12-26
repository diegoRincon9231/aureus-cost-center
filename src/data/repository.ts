import type { Row, Table } from './types';

/** Contrato de persistencia. La interfaz de usuario no sabe dónde viven los datos. */
export interface Repository {
  list<T extends Table>(table: T): Promise<Row<T>[]>;
  insert<T extends Table>(table: T, row: Row<T>): Promise<void>;
  update<T extends Table>(table: T, id: string, changes: Partial<Row<T>>): Promise<void>;
  remove(table: Table, id: string): Promise<void>;
}
