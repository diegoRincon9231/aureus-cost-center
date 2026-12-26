import { useState } from 'react';
import { FormDialog } from '../../components/FormDialog';
import { confirmDelete, PageHead, RowActions } from '../../components/ui';
import { useChange, useRows } from '../../data/hooks';
import { schemas, TIPOS_PASIVO, type Pasivo } from '../../data/types';
import { daysUntil, dueLabel } from '../../lib/calc';
import { money, shortDate, today } from '../../lib/format';

type Filter = 'pendientes' | 'pagados' | 'todos';

export function PasivosPage() {
  const all = useRows('pasivos').data ?? [];
  const change = useChange('pasivos');
  const [filter, setFilter] = useState<Filter>('pendientes');
  const [editing, setEditing] = useState<Pasivo | 'new' | null>(null);
  const item = editing === 'new' ? null : editing;

  const pending = all.filter((p) => !p.pagado);
  const sum = (l: Pasivo[]) => l.reduce((s, p) => s + p.monto, 0);
  const overdue = sum(pending.filter((p) => daysUntil(p.vence) < 0));
  const list = all
    .filter((p) => filter === 'todos' || (filter === 'pagados') === p.pagado)
    .sort((a, b) => a.vence.localeCompare(b.vence));

  return (
    <div className="wrap">
      <PageHead
        title={`Debes ${money(sum(pending))}`}
        subtitle={overdue ? `${money(overdue)} ya está vencido.` : 'No tienes nada vencido.'}
      >
        <div>
          <select aria-label="Mostrar" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            <option value="pendientes">Pendientes</option>
            <option value="pagados">Pagados</option>
            <option value="todos">Todos</option>
          </select>
        </div>
        <button className="main" onClick={() => setEditing('new')}>
          Agregar pasivo
        </button>
      </PageHead>
      {list.length ? (
        <table className="stack">
          <thead>
            <tr>
              <th>Concepto</th>
              <th>Tipo</th>
              <th>Vence</th>
              <th>Estado</th>
              <th className="num">Monto</th>
              <th />
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td data-l="Concepto">{p.nombre}</td>
                <td data-l="Tipo">{p.tipo}</td>
                <td data-l="Vence">{shortDate(p.vence)}</td>
                <td data-l="Estado" className={p.pagado ? 'good' : daysUntil(p.vence) < 0 ? 'bad' : ''}>
                  {dueLabel(p)}
                </td>
                <td data-l="Monto" className="num">
                  {money(p.monto)}
                </td>
                <td className="num">
                  <button
                    onClick={() =>
                      change.mutate({ type: 'update', id: p.id, changes: { pagado: !p.pagado } })
                    }
                  >
                    {p.pagado ? 'Marcar pendiente' : 'Marcar pagado'}
                  </button>
                </td>
                <RowActions
                  onEdit={() => setEditing(p)}
                  onDelete={() => confirmDelete(p.nombre) && change.mutate({ type: 'remove', id: p.id })}
                />
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty">No hay pasivos en esta lista.</p>
      )}
      {editing && (
        <FormDialog
          title={item ? 'Editar pasivo' : 'Agregar pasivo'}
          submitLabel={item ? 'Guardar cambios' : 'Agregar pasivo'}
          fields={[
            { name: 'nombre', label: 'Concepto', kind: 'text' },
            {
              name: 'tipo',
              label: 'Tipo',
              kind: 'select',
              options: TIPOS_PASIVO.map((t) => ({ value: t, label: t })),
            },
            { name: 'monto', label: 'Monto', kind: 'number' },
            { name: 'vence', label: 'Fecha de pago', kind: 'date' },
          ]}
          initial={{
            nombre: item?.nombre ?? '',
            tipo: item?.tipo ?? TIPOS_PASIVO[0],
            monto: String(item?.monto ?? ''),
            vence: item?.vence ?? today(),
          }}
          onClose={() => setEditing(null)}
          onSubmit={async (values) => {
            const row = schemas.pasivos.parse({
              ...values,
              id: item?.id ?? crypto.randomUUID(),
              pagado: item?.pagado ?? false,
            });
            await change.mutateAsync(
              item ? { type: 'update', id: row.id, changes: row } : { type: 'insert', row },
            );
          }}
        />
      )}
    </div>
  );
}
