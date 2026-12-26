import { useState, type FormEvent } from 'react';
import { confirmDelete } from '../../components/ui';
import { useChange, useRows } from '../../data/hooks';
import { schemas, type Chocolate } from '../../data/types';
import { chocolateCost, costPerGram, priceForMargin } from '../../lib/calc';
import { money, number, parseNumber } from '../../lib/format';
import { CoinRing } from './CoinRing';

/** Campo que guarda al salir; si el valor no es válido vuelve al anterior. */
function DraftInput({
  value,
  onCommit,
  ...rest
}: {
  value: string;
  onCommit: (v: string) => void;
  'aria-label'?: string;
  inputMode?: 'decimal' | 'numeric';
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      {...rest}
      value={draft ?? value}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (draft !== null && draft !== value) onCommit(draft);
        setDraft(null);
      }}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  );
}

export function ChocolateEditor({ chocolate: c }: { chocolate: Chocolate }) {
  const recipe = useRows('receta_items').data ?? [];
  const ingredients = useRows('ingredientes').data ?? [];
  const chocolates = useChange('chocolates');
  const items = useChange('receta_items');
  const [ingredient, setIngredient] = useState('');
  const [grams, setGrams] = useState('');
  const [target, setTarget] = useState('60');
  const [formError, setFormError] = useState('');

  const lines = recipe.filter((r) => r.chocolate_id === c.id);
  const k = chocolateCost(c, recipe, ingredients);
  const suggested = k.cost === null ? null : priceForMargin(k.cost, parseNumber(target) / 100);
  const available = ingredients.filter((i) => !lines.some((l) => l.ingrediente_id === i.id));

  const save = (field: 'nombre' | 'precio' | 'rinde' | 'otros', raw: string) => {
    const value = field === 'nombre' ? raw : parseNumber(raw);
    const result = schemas.chocolates.safeParse({ ...c, [field]: value });
    setFormError(result.success ? '' : (result.error.issues[0]?.message ?? 'Dato inválido.'));
    if (result.success)
      chocolates.mutate({ type: 'update', id: c.id, changes: { [field]: result.data[field] } });
  };

  function addIngredient(e: FormEvent) {
    e.preventDefault();
    const result = schemas.receta_items.safeParse({
      id: crypto.randomUUID(),
      chocolate_id: c.id,
      ingrediente_id: ingredient,
      gramos: parseNumber(grams),
    });
    if (!result.success) return setFormError('Elige un ingrediente y escribe los gramos.');
    setFormError('');
    items.mutate(
      { type: 'insert', row: result.data },
      { onSuccess: () => (setIngredient(''), setGrams('')) },
    );
  }

  return (
    <div className="edit">
      <section>
        <div className="fields">
          <label className="full">
            Nombre
            <DraftInput value={c.nombre} onCommit={(v) => save('nombre', v)} />
          </label>
          <label>
            Precio de venta
            <DraftInput inputMode="numeric" value={number(c.precio)} onCommit={(v) => save('precio', v)} />
          </label>
          <label>
            La receta rinde
            <DraftInput inputMode="numeric" value={number(c.rinde)} onCommit={(v) => save('rinde', v)} />
          </label>
          <label>
            Otros costos c/u
            <DraftInput inputMode="numeric" value={number(c.otros)} onCommit={(v) => save('otros', v)} />
          </label>
        </div>
        <p className="small soft">
          «Rinde»: unidades que salen de la receta. «Otros costos»: empaque y mano de obra por unidad.
        </p>
        <h3>Receta</h3>
        {lines.map((line) => {
          const ing = ingredients.find((i) => i.id === line.ingrediente_id);
          if (!ing) return null;
          return (
            <div className="rec" key={line.id}>
              <span>
                {ing.nombre}
                <br />
                <span className="small soft">{money(costPerGram(ing))} por gramo</span>
              </span>
              <DraftInput
                inputMode="decimal"
                aria-label={`Gramos de ${ing.nombre}`}
                value={number(line.gramos, 2)}
                onCommit={(v) => {
                  const g = parseNumber(v);
                  if (g > 0) items.mutate({ type: 'update', id: line.id, changes: { gramos: g } });
                }}
              />
              <span className="num">{money(line.gramos * costPerGram(ing))}</span>
              <button
                aria-label={`Quitar ${ing.nombre}`}
                onClick={() => items.mutate({ type: 'remove', id: line.id })}
              >
                ×
              </button>
            </div>
          );
        })}
        {!lines.length && <p className="soft">Agrega el primer ingrediente para calcular el costo.</p>}
        <form className="add" onSubmit={addIngredient}>
          <label>
            Ingrediente
            <select value={ingredient} onChange={(e) => setIngredient(e.target.value)}>
              <option value="">{ingredients.length ? 'Elige uno' : 'Créalos en Ingredientes'}</option>
              {available.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Gramos
            <input inputMode="decimal" value={grams} onChange={(e) => setGrams(e.target.value)} />
          </label>
          <button className="main">Agregar</button>
        </form>
        {formError && (
          <p className="bad small" role="alert">
            {formError}
          </p>
        )}
        <button
          className="link"
          onClick={() => confirmDelete(c.nombre) && chocolates.mutate({ type: 'remove', id: c.id })}
        >
          Eliminar este chocolate
        </button>
      </section>
      <aside className="result">
        <CoinRing inputs={k.inputs} other={c.otros} gain={k.gain ?? 0} price={c.precio} margin={k.margin} />
        {k.cost === null || k.gain === null ? (
          <p>Agrega ingredientes para ver la ganancia.</p>
        ) : (
          <>
            {[
              { label: 'Ingredientes', value: k.inputs, color: '--brown' },
              { label: 'Otros costos', value: c.otros, color: '--tan' },
              { label: 'Cuesta hacerlo', value: k.cost },
              {
                label: k.gain < 0 ? 'Pierdes por unidad' : 'Ganas por unidad',
                value: k.gain,
                color: '--goldfill',
              },
            ].map(({ label, value, color }) => (
              <div className="line" key={label}>
                <span>
                  {color && <i className="dot" style={{ background: `var(${color})` }} />}
                  {label}
                </span>
                <b>{money(value)}</b>
              </div>
            ))}
            <label>
              Quiero ganar (%)
              <input inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} />
            </label>
            <p className="small">
              {suggested === null ? 'La meta debe estar entre 0 y 99 %.' : `Véndelo a ${money(suggested)}.`}
            </p>
            <p className="small soft">Porcentaje sobre el precio de venta, sin impuestos ni comisiones.</p>
          </>
        )}
      </aside>
    </div>
  );
}
