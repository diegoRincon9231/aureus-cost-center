import { number, percent } from '../../lib/format';

type Props = { inputs: number; other: number; gain: number; price: number; margin: number | null };

export function CoinRing({ inputs, other, gain, price, margin }: Props) {
  const r = 78;
  const circumference = 2 * Math.PI * r;
  const total = gain < 0 ? inputs + other : price;
  const parts = [
    { key: 'inputs', value: inputs, color: '--brown' },
    { key: 'other', value: other, color: '--tan' },
    { key: 'gain', value: Math.max(0, gain), color: '--goldfill' },
  ];
  return (
    <svg viewBox="0 0 220 220" role="img" aria-label={`Ganancia ${percent(margin)}`}>
      <circle
        cx="110"
        cy="110"
        r="104"
        fill="none"
        stroke="var(--goldfill)"
        strokeWidth="5"
        strokeDasharray="0 8.168"
        strokeLinecap="round"
      />
      <g transform="rotate(-90 110 110)" fill="none" strokeWidth="26">
        {margin !== null &&
          parts.map((p, i) => {
            const offset = parts.slice(0, i).reduce((s, q) => s + (q.value / total) * circumference, 0);
            const length = (p.value / total) * circumference;
            return (
              <circle
                key={p.key}
                cx="110"
                cy="110"
                r={r}
                stroke={`var(${p.color})`}
                strokeDasharray={`${Math.max(0, length - 2)} ${circumference}`}
                strokeDashoffset={-offset}
              />
            );
          })}
      </g>
      <text
        x="110"
        y="116"
        textAnchor="middle"
        fontFamily="Playfair Display, serif"
        fontWeight="700"
        fontSize="34"
        fill="var(--ink)"
      >
        {margin === null ? '?' : `${number(margin * 100, 1)}%`}
      </text>
      <text x="110" y="136" textAnchor="middle" fontSize="13" fill="var(--soft)">
        {gain < 0 ? 'pérdida' : 'ganancia'}
      </text>
    </svg>
  );
}
