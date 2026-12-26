import type { Chocolate, Ingrediente, Pasivo, RecetaItem, Venta } from '../data/types';
import { fromIso, today } from './format';

export const costPerGram = (i: Ingrediente) => i.precio / i.gramos;

/** Costo y margen por unidad. null cuando todavía no hay receta. */
export function chocolateCost(c: Chocolate, recipe: RecetaItem[], ingredients: Ingrediente[]) {
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const lines = recipe.filter((r) => r.chocolate_id === c.id);
  const inputs =
    lines.reduce((sum, r) => {
      const ing = byId.get(r.ingrediente_id);
      return sum + (ing ? r.gramos * costPerGram(ing) : 0);
    }, 0) / c.rinde;
  const cost = lines.length ? inputs + c.otros : null;
  const gain = cost === null ? null : c.precio - cost;
  return { inputs, cost, gain, margin: gain === null ? null : gain / c.precio };
}

/** Precio de venta necesario para un margen objetivo (0 a 1). */
export const priceForMargin = (cost: number, margin: number) =>
  margin >= 0 && margin < 1 ? cost / (1 - margin) : null;

export function totals(sales: Venta[]) {
  let total = 0,
    units = 0,
    gain = 0,
    costed = 0;
  for (const v of sales) {
    const amount = v.cantidad * v.precio;
    total += amount;
    units += v.cantidad;
    if (v.costo_unitario !== null) {
      gain += amount - v.cantidad * v.costo_unitario;
      costed += amount;
    }
  }
  return { total, units, gain, margin: costed ? gain / costed : null, uncosted: total - costed };
}

export const daysUntil = (date: string, from = today()) =>
  Math.round((fromIso(date).getTime() - fromIso(from).getTime()) / 864e5);

export function dueLabel(p: Pasivo, from = today()) {
  if (p.pagado) return 'Pagado';
  const d = daysUntil(p.vence, from);
  if (d < 0) return `Vencido hace ${-d} ${d === -1 ? 'día' : 'días'}`;
  if (d === 0) return 'Vence hoy';
  return d === 1 ? 'Vence mañana' : `Vence en ${d} días`;
}
