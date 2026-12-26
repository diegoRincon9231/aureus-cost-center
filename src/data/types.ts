import { z } from 'zod';

const id = z.string().min(1);
const nombre = z.string().trim().min(1, 'Escribe un nombre.');
const positivo = z.coerce.number().positive('Escribe un número mayor que cero.');
const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Elige una fecha.');

export const CANALES = ['Tienda en línea', 'Instagram', 'WhatsApp', 'En persona'] as const;
export const TIPOS_PASIVO = ['Proveedor', 'Crédito', 'Servicio', 'Nómina', 'Impuesto', 'Otro'] as const;

export const schemas = {
  ingredientes: z.object({ id, nombre, precio: positivo, gramos: positivo }),
  chocolates: z.object({
    id,
    nombre,
    precio: positivo,
    rinde: z.coerce.number().int('Debe ser un número entero.').positive('Debe ser mayor que cero.'),
    otros: z.coerce.number().min(0),
  }),
  receta_items: z.object({ id, chocolate_id: id, ingrediente_id: id, gramos: positivo }),
  ventas: z.object({
    id,
    chocolate_id: id.nullable(),
    nombre,
    cantidad: z.coerce.number().int('Debe ser un número entero.').positive('Debe ser mayor que cero.'),
    precio: positivo,
    costo_unitario: z.coerce.number().nullable(),
    fecha,
    canal: z.enum(CANALES),
  }),
  pasivos: z.object({
    id,
    nombre,
    tipo: z.enum(TIPOS_PASIVO),
    monto: positivo,
    vence: fecha,
    pagado: z.boolean(),
  }),
};

export type Table = keyof typeof schemas;
export type Row<T extends Table> = z.infer<(typeof schemas)[T]>;
export type Ingrediente = Row<'ingredientes'>;
export type Chocolate = Row<'chocolates'>;
export type RecetaItem = Row<'receta_items'>;
export type Venta = Row<'ventas'>;
export type Pasivo = Row<'pasivos'>;
