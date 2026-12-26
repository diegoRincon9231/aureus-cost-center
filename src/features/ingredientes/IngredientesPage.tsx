import { useState } from 'react';
import { FormDialog } from '../../components/FormDialog';
import { confirmDelete, PageHead, RowActions } from '../../components/ui';
import { useChange, useRows } from '../../data/hooks';
import { schemas, type Ingrediente } from '../../data/types';
import { costPerGram } from '../../lib/calc';
import { money, number } from '../../lib/format';

export function IngredientesPage() {
  const list = [...(useRows('ingredientes').data ?? [])].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const change = useChange('ingredientes');
  const [editing, setEditing] = useState<Ingrediente | 'new' | null>(null);
  const item = editing === 'new' ? null : editing;

  return (
    <div className="wrap">
      <PageHead
        title="Ingredientes"
        subtitle="Lo que pagas por cada empaque define el valor del gramo en todas las recetas."
      >
        <button className="main" onClick={() => setEditing('new')}>
          Agregar ingrediente
        </button>
      </PageHead>
      {list.length ? (
        <table className="stack">
          <thead>
            <tr>
              <th>Ingrediente</th>
              <th className="num">Precio del empaque</th>
              <th className="num">Gramos</th>
              <th className="num">Valor del gramo</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((i) => (
              <tr key={i.id}>
                <td data-l="Ingrediente">{i.nombre}</td>
                <td data-l="Precio del empaque" className="num">
                  {money(i.precio)}
                </td>
                <td data-l="Gramos" className="num">
                  {number(i.gramos)} g
                </td>
                <td data-l="Valor del gramo" className="num">
                  ${number(costPerGram(i), 1)}
                </td>
                <RowActions
                  onEdit={() => setEditing(i)}
                  onDelete={() => confirmDelete(i.nombre) && change.mutate({ type: 'remove', id: i.id })}
                />
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty">Agrega un ingrediente con lo que pagaste y los gramos que trae.</p>
      )}
      {editing && (
        <FormDialog
          title={item ? 'Editar ingrediente' : 'Agregar ingrediente'}
          submitLabel={item ? 'Guardar cambios' : 'Agregar ingrediente'}
          fields={[
            { name: 'nombre', label: 'Nombre', kind: 'text' },
            { name: 'precio', label: 'Precio del empaque', kind: 'number' },
            { name: 'gramos', label: 'Gramos que trae', kind: 'number' },
          ]}
          initial={
            item ? { nombre: item.nombre, precio: String(item.precio), gramos: String(item.gramos) } : {}
          }
          onClose={() => setEditing(null)}
          onSubmit={async (values) => {
            const row = schemas.ingredientes.parse({ ...values, id: item?.id ?? crypto.randomUUID() });
            await change.mutateAsync(
              item ? { type: 'update', id: row.id, changes: row } : { type: 'insert', row },
            );
          }}
        />
      )}
    </div>
  );
}
