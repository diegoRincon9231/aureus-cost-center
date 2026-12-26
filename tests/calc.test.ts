import { describe, expect, it } from 'vitest';
import { createLocalRepository } from '../src/data/localRepository';
import { chocolateCost, dueLabel, priceForMargin, totals } from '../src/lib/calc';
import { parseNumber } from '../src/lib/format';

const choc = { id: 'c', nombre: 'Praliné', precio: 7000, rinde: 20, otros: 1200 };
const ing = { id: 'i', nombre: 'Chocolate', precio: 100000, gramos: 1000 };
const line = { id: 'r', chocolate_id: 'c', ingrediente_id: 'i', gramos: 200 };

describe('cálculos', () => {
  it('saca costo y margen por unidad', () => {
    const k = chocolateCost(choc, [line], [ing]);
    expect(k.cost).toBe(2200);
    expect(k.margin).toBeCloseTo(4800 / 7000);
  });
  it('no inventa margen sin receta', () => expect(chocolateCost(choc, [], [ing]).margin).toBeNull());
  it('sugiere precio para un margen', () => {
    expect(priceForMargin(2000, 0.6)).toBeCloseTo(5000);
    expect(priceForMargin(2000, 1)).toBeNull();
  });
  it('excluye de la ganancia lo que no tiene costo', () => {
    const base = {
      chocolate_id: 'c',
      nombre: 'x',
      cantidad: 2,
      precio: 100,
      fecha: '2026-12-01',
      canal: 'Instagram' as const,
    };
    const t = totals([
      { ...base, id: '1', costo_unitario: 40 },
      { ...base, id: '2', costo_unitario: null },
    ]);
    expect(t).toMatchObject({ total: 400, gain: 120, uncosted: 200, margin: 0.6 });
  });
  it('lee números colombianos', () => {
    expect(parseNumber('1.250')).toBe(1250);
    expect(parseNumber('2,5')).toBe(2.5);
  });
  it('describe vencimientos', () => {
    const p = { id: 'p', nombre: 'x', tipo: 'Otro' as const, monto: 1, vence: '2026-12-22', pagado: false };
    expect(dueLabel(p, '2026-12-26')).toBe('Vencido hace 4 días');
  });
});

describe('repositorio local', () => {
  it('no borra un ingrediente en uso y limpia la receta al borrar el chocolate', async () => {
    const map = new Map<string, string>();
    const repo = createLocalRepository({
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => void map.set(k, v),
    });
    await repo.insert('ingredientes', ing);
    await repo.insert('chocolates', choc);
    await repo.insert('receta_items', line);
    await expect(repo.remove('ingredientes', 'i')).rejects.toThrow('receta');
    await repo.remove('chocolates', 'c');
    expect(await repo.list('receta_items')).toEqual([]);
  });
});
