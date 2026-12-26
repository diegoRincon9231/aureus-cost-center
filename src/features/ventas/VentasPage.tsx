import { useState } from 'react';
import { confirmDelete, MonthSelect, PageHead, RowActions } from '../../components/ui';
import { useChange, useRows } from '../../data/hooks';
import type { Venta } from '../../data/types';
import { totals } from '../../lib/calc';
import { lastMonths, money, monthName, number, shortDate } from '../../lib/format';
import { SaleDialog } from './SaleDialog';

export function VentasPage() {
  const [month, setMonth] = useState(() => lastMonths(1)[0]!);
  const [editing, setEditing] = useState<Venta | 'new' | null>(null);
  const sales = useRows('ventas').data ?? [];
  const hasChocolates = !!useRows('chocolates').data?.length;
  const change = useChange('ventas');

  const list = sales.filter((v) => v.fecha.startsWith(month)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const t = totals(list);

  return (
    <div className="wrap">
      <PageHead
        title="Ventas"
        subtitle={`${number(t.units)} chocolates por ${money(t.total)}, con ${money(t.gain)} de ganancia.`}
      >
        <div>
          <MonthSelect value={month} onChange={setMonth} />
        </div>
        <button className="main" disabled={!hasChocolates} onClick={() => setEditing('new')}>
          Registrar venta
        </button>
      </PageHead>
      {list.length ? (
        <table className="stack">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Chocolate</th>
              <th>Canal</th>
              <th className="num">Cantidad</th>
              <th className="num">Total</th>
              <th className="num">Ganancia</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((v) => (
              <tr key={v.id}>
                <td data-l="Fecha">{shortDate(v.fecha)}</td>
                <td data-l="Chocolate">{v.nombre}</td>
                <td data-l="Canal">{v.canal}</td>
                <td data-l="Cantidad" className="num">
                  {number(v.cantidad)}
                </td>
                <td data-l="Total" className="num">
                  {money(v.cantidad * v.precio)}
                </td>
                <td data-l="Ganancia" className="num">
                  {v.costo_unitario === null
                    ? 'Falta receta'
                    : money((v.precio - v.costo_unitario) * v.cantidad)}
                </td>
                <RowActions
                  onEdit={() => setEditing(v)}
                  onDelete={() => confirmDelete('esta venta') && change.mutate({ type: 'remove', id: v.id })}
                />
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty">
          {hasChocolates
            ? `No hay ventas en ${monthName(month).toLowerCase()}.`
            : 'Agrega un chocolate para poder registrar ventas.'}
        </p>
      )}
      {editing && (
        <SaleDialog sale={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
