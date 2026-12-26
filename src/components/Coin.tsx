const GOLD = '#e8c27a';
const at = (r: number, a: number) => [200 + r * Math.cos(a), 200 + r * Math.sin(a)] as const;

const lines = Array.from({ length: 26 }, (_, i) => {
  const y = 122 + i * 6;
  return { y, half: Math.sqrt(Math.max(0, 84 ** 2 - (y - 200) ** 2)) };
});

const leaves = [-1, 1].flatMap((side) =>
  Array.from({ length: 13 }, (_, i) =>
    [-1, 1].map((off) => {
      const a = Math.PI / 2 + side * (0.16 + i * 0.205);
      const [x, y] = at(108, a);
      return `translate(${x} ${y}) rotate(${(a * 180) / Math.PI + side * 90 + off * side * 32})`;
    }),
  ).flat(),
);

/** Moneda áurea grabada a línea. */
export function Coin() {
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label="Moneda áurea grabada con corona de laurel">
      <g fill="none" stroke={GOLD}>
        <circle cx="200" cy="200" r="192" strokeWidth="2" />
        <circle cx="200" cy="200" r="181" strokeWidth="7" strokeDasharray="0 11.37" strokeLinecap="round" />
        <circle cx="200" cy="200" r="171" />
        {lines.map((l) => (
          <path key={l.y} d={`M${200 - l.half} ${l.y}H${200 + l.half}`} strokeWidth=".7" opacity=".55" />
        ))}
        {leaves.map((t) => (
          <g key={t} transform={t}>
            <path d="M0 0C9-11 23-10 32 0C23 10 9 11 0 0Z" fill="#6b4e32" strokeWidth="1.6" />
            <path d="M0 0H27M9-1l5-5M15-1l5-5M9 1l4 4M15 1l4 4" strokeWidth=".9" />
          </g>
        ))}
      </g>
      <defs>
        <path id="arc" d="M52 200A148 148 0 0 1 348 200" />
      </defs>
      <text fontFamily="Playfair Display, serif" fontWeight="700" fontSize="27" letterSpacing="9" fill={GOLD}>
        <textPath href="#arc" startOffset="50%" textAnchor="middle">
          AVREVS
        </textPath>
      </text>
      <text
        x="200"
        y="244"
        textAnchor="middle"
        fontFamily="Playfair Display, serif"
        fontWeight="700"
        fontSize="124"
        fill={GOLD}
        stroke="#6b4e32"
        strokeWidth="10"
        paintOrder="stroke"
      >
        A
      </text>
    </svg>
  );
}
