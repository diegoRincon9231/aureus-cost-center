import type { ReactNode } from 'react';
import { lastMonths, monthName } from '../lib/format';

export function MonthSelect({ value, onChange }: { value: string; onChange: (m: string) => void }) {
  return (
    <select aria-label="Mes" value={value} onChange={(e) => onChange(e.target.value)}>
      {lastMonths().map((m) => (
        <option key={m} value={m}>
          {monthName(m)} {m.slice(0, 4)}
        </option>
      ))}
    </select>
  );
}

export function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <td className="num">
      <button className="link" onClick={onEdit}>
        Editar
      </button>
      <button className="link" onClick={onDelete}>
        Eliminar
      </button>
    </td>
  );
}

export function PageHead({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="row between head">
      <div>
        <h1>{title}</h1>
        <p className="soft">{subtitle}</p>
      </div>
      <div className="row">{children}</div>
    </div>
  );
}

export const confirmDelete = (what: string) => window.confirm(`¿Eliminar ${what}? No se puede deshacer.`);
