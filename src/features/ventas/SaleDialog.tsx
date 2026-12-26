import { FormDialog } from '../../components/FormDialog';
import { useChange, useRows } from '../../data/hooks';
import { CANALES, schemas, type Venta } from '../../data/types';
import { chocolateCost } from '../../lib/calc';
import { today } from '../../lib/format';

export function SaleDialog({ sale, onClose }: { sale?: Venta; onClose: () => void }) {
  const chocolates = useRows('chocolates').data;
  const recipe = useRows('receta_items').data;
  const ingredients = useRows('ingredientes').data;
  const change = useChange('ventas');
  if (!chocolates || !recipe || !ingredients) return null;

  const first = chocolates[0];
  const options = chocolates.map((c) => ({ value: c.id, label: c.nombre }));
  if (sale && !sale.chocolate_id) options.unshift({ value: '', label: `${sale.nombre} (eliminado)` });

  return (
    <FormDialog
      title={sale ? 'Editar venta' : 'Registrar venta'}
      submitLabel={sale ? 'Guardar cambios' : 'Registrar venta'}
      onClose={onClose}
      fields={[
        { name: 'chocolate_id', label: 'Chocolate', kind: 'select', options },
        { name: 'cantidad', label: 'Cantidad', kind: 'number' },
        { name: 'precio', label: 'Precio por unidad', kind: 'number' },
        { name: 'fecha', label: 'Fecha', kind: 'date' },
        {
          name: 'canal',
          label: 'Canal',
          kind: 'select',
          options: CANALES.map((c) => ({ value: c, label: c })),
        },
      ]}
      initial={{
        chocolate_id: sale ? (sale.chocolate_id ?? '') : (first?.id ?? ''),
        cantidad: String(sale?.cantidad ?? 1),
        precio: String(sale?.precio ?? first?.precio ?? ''),
        fecha: sale?.fecha ?? today(),
        canal: sale?.canal ?? CANALES[0],
      }}
      derive={(name, value): Record<string, string> => {
        const chosen = name === 'chocolate_id' ? chocolates.find((c) => c.id === value) : undefined;
        return chosen ? { precio: String(chosen.precio) } : {};
      }}
      onSubmit={async (values) => {
        const chocolate = chocolates.find((c) => c.id === values.chocolate_id);
        // El costo se congela al vender; solo se recalcula si cambia el chocolate.
        const keep = sale && sale.chocolate_id === (chocolate?.id ?? null);
        const row = schemas.ventas.parse({
          ...values,
          id: sale?.id ?? crypto.randomUUID(),
          chocolate_id: chocolate?.id ?? null,
          nombre: chocolate?.nombre ?? sale?.nombre ?? '',
          costo_unitario: keep
            ? sale.costo_unitario
            : chocolate
              ? chocolateCost(chocolate, recipe, ingredients).cost
              : null,
        });
        await change.mutateAsync(
          sale ? { type: 'update', id: row.id, changes: row } : { type: 'insert', row },
        );
      }}
    />
  );
}
