import { useState } from 'react';
import { FormDialog } from '../../components/FormDialog';
import { PageHead } from '../../components/ui';
import { useChange, useRows } from '../../data/hooks';
import { schemas } from '../../data/types';
import { chocolateCost } from '../../lib/calc';
import { money, percent } from '../../lib/format';
import { ChocolateEditor } from './ChocolateEditor';

export function ChocolatesPage() {
  const chocolates = [...(useRows('chocolates').data ?? [])].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const recipe = useRows('receta_items').data ?? [];
  const ingredients = useRows('ingredientes').data ?? [];
  const change = useChange('chocolates');
  const [selected, setSelected] = useState('');
  const [adding, setAdding] = useState(false);
  const current = chocolates.find((c) => c.id === selected) ?? chocolates[0];

  return (
    <div className="wrap">
      <PageHead title="Chocolates" subtitle="Arma la receta en gramos y mira cuánto te deja cada uno.">
        <button className="main" onClick={() => setAdding(true)}>
          Agregar chocolate
        </button>
      </PageHead>
      {current ? (
        <div className="choc">
          <div className="pick">
            {chocolates.map((c) => {
              const { margin } = chocolateCost(c, recipe, ingredients);
              return (
                <button key={c.id} aria-pressed={c.id === current.id} onClick={() => setSelected(c.id)}>
                  <span>
                    {c.nombre}
                    <br />
                    <span className="small soft">{money(c.precio)}</span>
                  </span>
                  <b>{margin === null ? '' : percent(margin)}</b>
                </button>
              );
            })}
          </div>
          <ChocolateEditor key={current.id} chocolate={current} />
        </div>
      ) : (
        <p className="empty">Agrega tu primer chocolate con su precio de venta y luego arma la receta.</p>
      )}
      {adding && (
        <FormDialog
          title="Agregar chocolate"
          submitLabel="Agregar chocolate"
          fields={[
            { name: 'nombre', label: 'Nombre', kind: 'text' },
            { name: 'precio', label: 'Precio de venta', kind: 'number' },
          ]}
          initial={{}}
          onClose={() => setAdding(false)}
          onSubmit={async (values) => {
            const row = schemas.chocolates.parse({ ...values, id: crypto.randomUUID(), rinde: 1, otros: 0 });
            await change.mutateAsync({ type: 'insert', row });
            setSelected(row.id);
          }}
        />
      )}
    </div>
  );
}
