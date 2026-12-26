import { useEffect, useRef, useState, type FormEvent } from 'react';
import { parseNumber } from '../lib/format';

export type Field = { name: string; label: string } & (
  { kind: 'text' | 'date' | 'number' } | { kind: 'select'; options: { value: string; label: string }[] }
);

type Props = {
  title: string;
  submitLabel: string;
  fields: Field[];
  initial: Record<string, string>;
  onSubmit: (values: Record<string, string | number>) => Promise<void>;
  onClose: () => void;
  /** Permite, por ejemplo, traer el precio al elegir un chocolate. */
  derive?: (name: string, value: string) => Record<string, string>;
};

export function FormDialog({ title, submitLabel, fields, initial, onSubmit, onClose, derive }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const parsed = fields.map((f) => {
        const raw = values[f.name] ?? '';
        return [f.name, f.kind === 'number' ? parseNumber(raw) : raw.trim()] as const;
      });
      await onSubmit(Object.fromEntries(parsed));
      onClose();
    } catch (err) {
      const issues = (err as { issues?: { message: string; path: (string | number)[] }[] }).issues;
      const first = issues?.[0];
      const label = fields.find((f) => f.name === first?.path[0])?.label;
      setError(first ? `${label ?? 'Dato'}: ${first.message}` : (err as Error).message);
      setBusy(false);
    }
  }

  const change = (name: string, value: string) =>
    setValues((v) => ({ ...v, [name]: value, ...derive?.(name, value) }));

  return (
    <dialog ref={ref} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <h2>{title}</h2>
        {fields.map((f) => (
          <label key={f.name}>
            {f.label}
            {f.kind === 'select' ? (
              <select value={values[f.name] ?? ''} onChange={(e) => change(f.name, e.target.value)}>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={f.kind === 'number' ? 'text' : f.kind}
                inputMode={f.kind === 'number' ? 'decimal' : undefined}
                value={values[f.name] ?? ''}
                onChange={(e) => change(f.name, e.target.value)}
              />
            )}
          </label>
        ))}
        {error && (
          <p className="bad small" role="alert">
            {error}
          </p>
        )}
        <div className="row">
          <button className="main" disabled={busy}>
            {submitLabel}
          </button>
          <button type="button" className="link" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </dialog>
  );
}
