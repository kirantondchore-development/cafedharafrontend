export const CATS = {
  frozen: "❄️ Frozen items",
  kirana: "🛒 Kirana items",
  disposable: "🥤 Use & throw items",
};
export const SHORT = { frozen: "Frozen", kirana: "Kirana", disposable: "Use & throw" };
export const ST = {
  red: { label: "OUT / REFILL", color: "var(--r)" },
  yellow: { label: "IN USE", color: "var(--y)" },
  green: { label: "FULL", color: "var(--g)" },
};
export const ORDER = { red: 0, yellow: 1, green: 2 };

export const inr = (x) => "₹" + Math.round(x || 0).toLocaleString("en-IN");
export const num = (x) => Math.round((x || 0) * 100) / 100;

export const count = (list) => {
  const c = { red: 0, yellow: 0, green: 0 };
  list.forEach((i) => c[i.status]++);
  return c;
};

// red first, then yellow, then green; emptiest first inside each colour
export const sortByStatus = (list) =>
  [...list].sort(
    (a, b) => ORDER[a.status] - ORDER[b.status] || a.current / a.full_stock - b.current / b.full_stock
  );

// ---- pack helpers: quantities are stored in the base unit (kg, L, pcs); price is per pack ----
export const hasPack = (i) => Number(i.pack_size) !== 1;
export const costOf = (i, q) => (q / (i.pack_size || 1)) * i.price;
export const fmt = (i, q) =>
  hasPack(i) ? `${num(q)} ${i.unit} (${num(q / i.pack_size)} packs)` : `${num(q)} ${i.unit}`;
