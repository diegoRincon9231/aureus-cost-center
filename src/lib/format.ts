const nf = (n: number, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d });
export const number = nf;
export const money = (n: number) => `${n < 0 ? '-' : ''}$${nf(Math.abs(Math.round(n)))}`;
export const percent = (n: number | null) => (n === null ? 'Sin dato' : `${nf(n * 100, 1)} %`);

/** "1.250" son mil doscientos cincuenta; "2,5" y "2.5" son dos y medio. */
export function parseNumber(value: string): number {
  let v = value.replace(/[^\d.,-]/g, '');
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(v)) v = v.replace(/\./g, '');
  return parseFloat(v.replace(',', '.'));
}

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = (s: string) => {
  const [y = 1970, m = 1, d = 1] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => isoDate(new Date());
export const shortDate = (s: string) =>
  fromIso(s).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
export const monthName = (month: string) => {
  const name = fromIso(`${month}-01`).toLocaleDateString('es-CO', { month: 'long' });
  return name.charAt(0).toUpperCase() + name.slice(1);
};
export const lastMonths = (count = 12) =>
  Array.from({ length: count }, (_, i) => {
    const now = new Date();
    return isoDate(new Date(now.getFullYear(), now.getMonth() - i, 1)).slice(0, 7);
  });
