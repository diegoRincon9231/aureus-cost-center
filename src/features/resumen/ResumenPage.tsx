import { useState } from 'react';
import { MonthSelect } from '../../components/ui';
import { useRows } from '../../data/hooks';
import { daysUntil, dueLabel, totals } from '../../lib/calc';
import { fromIso, isoDate, lastMonths, money, monthName, number, percent, shortDate } from '../../lib/format';
import { SaleDialog } from '../ventas/SaleDialog';

export function ResumenPage() {
  const current = lastMonths(1)[0]!;
  const [month, setMonth] = useState(current);
  const [hover, setHover] = useState('');
  const [adding, setAdding] = useState(false);
  const sales = useRows('ventas').data ?? [];
  const hasChocolates = !!useRows('chocolates').data?.length;
  const liabilities = useRows('pasivos').data ?? [];

  const list = sales.filter((v) => v.fecha.startsWith(month));
  const t = totals(list);

  const start = fromIso(`${month}-01`);
  const previous = isoDate(new Date(start.getFullYear(), start.getMonth() - 1, 1)).slice(0, 7);
  const limit = month === current ? new Date().getDate() : 31;
  const before = totals(sales.filter((v) => v.fecha.startsWith(previous) && +v.fecha.slice(8) <= limit));
  const delta = before.total ? (t.total - before.total) / before.total : null;

  const days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const byDay = Array.from({ length: days }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`;
    return { date, total: totals(list.filter((v) => v.fecha === date)).total };
  });
  const max = Math.max(1, ...byDay.map((d) => d.total));

  const ranking = [...new Set(list.map((v) => v.nombre))]
    .map((name) => ({ name, ...totals(list.filter((v) => v.nombre === name)) }))
    .sort((a, b) => b.total - a.total);
  const pending = liabilities.filter((p) => !p.pagado).sort((a, b) => a.vence.localeCompare(b.vence));
  const owed = pending.reduce((s, p) => s + p.monto, 0);

  return (
    <>
      <div className="hero">
        <div className="wrap">
          <div className="row between">
            <h1>
              {monthName(month)} {month === current ? 'va en' : 'cerró en'} {money(t.total)}
            </h1>
            <div className="row">
              <MonthSelect value={month} onChange={setMonth} />
              <button className="main" disabled={!hasChocolates} onClick={() => setAdding(true)}>
                Registrar venta
              </button>
            </div>
          </div>
          <p>
            {delta === null
              ? `No hay ventas de ${monthName(previous).toLowerCase()} para comparar.`
              : `${number(Math.abs(delta) * 100)} % ${delta < 0 ? 'menos' : 'más'} que en ${monthName(previous).toLowerCase()} (${money(before.total)}).`}
          </p>
          <div className="kpi">
            <div>
              <b>{money(t.gain)}</b>
              <span>Ganancia, {percent(t.margin)} de lo vendido</span>
            </div>
            <div>
              <b>{number(t.units)}</b>
              <span>Chocolates vendidos</span>
            </div>
            <div>
              <b>{money(owed)}</b>
              <span>Pasivos por pagar</span>
            </div>
          </div>
          <p className="small">{hover || 'Ventas por día'}</p>
          <div className="bars" role="img" aria-label="Ventas por día. El detalle está en la pestaña Ventas.">
            {byDay.map((d) => (
              <div key={d.date} onPointerEnter={() => setHover(`${shortDate(d.date)}: ${money(d.total)}`)}>
                <i style={{ height: `${(d.total / max) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="days" aria-hidden="true">
            {byDay.map((d, i) => (
              <span key={d.date}>{i === 0 || (i + 1) % 5 === 0 ? i + 1 : ''}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap two">
        <section>
          <h2>Qué chocolate vende más</h2>
          {ranking.map((r) => (
            <div className="hb" key={r.name}>
              <span>
                {r.name}{' '}
                <span className="soft small">
                  {number(r.units)} unidades,{' '}
                  {r.margin === null ? 'falta la receta' : `ganancia ${percent(r.margin)}`}
                </span>
              </span>
              <b>{money(r.total)}</b>
              <div className="t">
                <i style={{ width: `${(r.total / (ranking[0]?.total || 1)) * 100}%` }} />
              </div>
            </div>
          ))}
          {!ranking.length && <p className="empty soft">Todavía no hay ventas este mes.</p>}
        </section>
        <section>
          <h2>Lo próximo por pagar</h2>
          {pending.slice(0, 5).map((p) => (
            <div className="line" key={p.id}>
              <span>
                {p.nombre}
                <br />
                <span className={`small ${daysUntil(p.vence) < 0 ? 'bad' : 'soft'}`}>{dueLabel(p)}</span>
              </span>
              <b>{money(p.monto)}</b>
            </div>
          ))}
          {!pending.length && <p className="empty soft">No tienes pasivos pendientes.</p>}
        </section>
      </div>
      {adding && <SaleDialog onClose={() => setAdding(false)} />}
    </>
  );
}
