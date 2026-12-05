import { SHORT, count } from "../utils.js";

const COLORS = [
  ["red", "var(--r)"],
  ["yellow", "var(--y)"],
  ["green", "var(--g)"],
];

export function Pie({ c }) {
  const total = c.red + c.yellow + c.green;
  if (!total) return null;
  let a = -Math.PI / 2;
  const slices = COLORS.filter(([k]) => c[k]).map(([k, col]) => {
    const n = c[k];
    if (n === total) return <circle key={k} cx="60" cy="60" r="55" style={{ fill: col }} />;
    const b = a + (n / total) * 2 * Math.PI;
    const [x1, y1, x2, y2] = [60 + 55 * Math.cos(a), 60 + 55 * Math.sin(a), 60 + 55 * Math.cos(b), 60 + 55 * Math.sin(b)];
    const d = `M60 60 L${x1} ${y1} A55 55 0 ${n / total > 0.5 ? 1 : 0} 1 ${x2} ${y2} Z`;
    a = b;
    return <path key={k} d={d} style={{ fill: col }} />;
  });
  return (
    <svg viewBox="0 0 120 120" width="150" height="150">
      {slices}
    </svg>
  );
}

export function Bars({ items }) {
  const cats = Object.keys(SHORT);
  const cs = Object.fromEntries(cats.map((k) => [k, count(items.filter((i) => i.category === k))]));
  const mx = Math.max(1, ...cats.flatMap((k) => [cs[k].red, cs[k].yellow, cs[k].green]));
  const gw = 140, bw = 26;
  return (
    <svg viewBox="0 0 420 200" style={{ width: "100%", maxWidth: 520 }}>
      {cats.map((k, g) => {
        const x0 = g * gw + gw / 2 - bw * 1.5 - 6;
        return (
          <g key={k}>
            {COLORS.map(([s, col], j) => {
              const h = (cs[k][s] / mx) * 120, x = x0 + j * (bw + 6);
              return (
                <g key={s}>
                  <rect x={x} y={150 - h} width={bw} height={h} rx="3" style={{ fill: col }} />
                  <text x={x + bw / 2} y={144 - h} textAnchor="middle" fontSize="12" style={{ fill: "var(--tx)" }}>
                    {cs[k][s]}
                  </text>
                </g>
              );
            })}
            <text x={g * gw + gw / 2} y="172" textAnchor="middle" fontSize="12" style={{ fill: "var(--mu)" }}>
              {SHORT[k]}
            </text>
          </g>
        );
      })}
      <line x1="10" y1="150" x2="410" y2="150" style={{ stroke: "var(--bd)" }} />
    </svg>
  );
}
