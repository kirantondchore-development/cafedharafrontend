import { useEffect, useState } from "react";
import { api } from "../api.js";
import { Bars, Pie } from "./Charts.jsx";
import { CATS, ST, count, inr, num, sortByStatus } from "../utils.js";

export default function Dashboard({ items }) {
  const [rep, setRep] = useState(null);
  useEffect(() => {
    api.report().then(setRep).catch(() => {});
  }, [items]);

  const c = count(items);
  const total = items.length;
  const pc = (n) => (total ? Math.round((n / total) * 100) : 0);
  let value = 0, refillCost = 0;
  items.forEach((i) => {
    value += i.current * i.price;
    if (i.status === "red") refillCost += Math.max(0, i.full_stock - i.current) * i.price;
  });
  const top = rep?.rows?.[0]?.name || "–";
  const needRefill = items.filter((i) => i.status === "red");

  return (
    <>
      <div className="kpi">
        <div>Total items<b>{total}</b></div>
        <div>Stock value in hand<b>{inr(value)}</b></div>
        <div>Refill cost needed<b>{inr(refillCost)}</b></div>
        <div>Used this month (cost)<b>{inr(rep?.total_cost)}</b></div>
        <div>Most used this month<b>{top}</b></div>
        <div>Items needing refill<b>{c.red}</b></div>
      </div>

      <div className="sum">
        <div className="s-r"><b>{c.red}</b>Out of stock / refill</div>
        <div className="s-y"><b>{c.yellow}</b>In use</div>
        <div className="s-g"><b>{c.green}</b>Full</div>
      </div>

      <div className="charts">
        <div className="card">
          <h2>Bar chart: status by category</h2>
          <Bars items={items} />
        </div>
        <div className="card">
          <h2>Pie chart: overall status</h2>
          <div className="pieW">
            <Pie c={c} />
            <div className="leg">
              <div><i style={{ background: "var(--r)" }} />Out / refill: {c.red} ({pc(c.red)}%)</div>
              <div><i style={{ background: "var(--y)" }} />In use: {c.yellow} ({pc(c.yellow)}%)</div>
              <div><i style={{ background: "var(--g)" }} />Full: {c.green} ({pc(c.green)}%)</div>
            </div>
          </div>
        </div>
      </div>

      {Object.keys(CATS).map((k) => {
        const list = sortByStatus(items.filter((i) => i.category === k));
        const cc = count(list);
        const v = list.reduce((s, i) => s + i.current * i.price, 0);
        return (
          <div className="card" key={k}>
            <h2>{CATS[k]}</h2>
            <div className="sub">🔴 {cc.red} · 🟡 {cc.yellow} · 🟢 {cc.green} · Stock value {inr(v)}</div>
            {list.length === 0 ? (
              <div className="sub">No items</div>
            ) : (
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      <th>#</th><th>Item</th><th>Status</th>
                      <th className="n">Remaining</th><th className="n">Full stock</th><th className="n">Filled</th>
                      <th className="n">Refill qty</th><th className="n">Refill cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((i, n) => {
                      const rq = num(Math.max(0, i.full_stock - i.current));
                      const full = i.status === "green";
                      return (
                        <tr key={i.id} className={`r-${i.status}`}>
                          <td>{n + 1}</td>
                          <td><b>{i.name}</b></td>
                          <td><span className="st" style={{ color: ST[i.status].color }}>{i.current <= 0 ? "OUT OF STOCK" : ST[i.status].label}</span></td>
                          <td className="n">{num(i.current)} {i.unit}</td>
                          <td className="n">{num(i.full_stock)} {i.unit}</td>
                          <td className="n">{Math.round((i.current / i.full_stock) * 100)}%</td>
                          <td className="n">{full ? "–" : `${rq} ${i.unit}`}</td>
                          <td className="n">{full ? "–" : inr(rq * i.price)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}

      <div className="card">
        <h2>🛒 Refill list</h2>
        {needRefill.length ? (
          <pre>
            {needRefill
              .map((i) => {
                const q = num(i.full_stock - i.current);
                return `• ${i.name} (${CATS[i.category].split(" ")[0]}) – order ${q} ${i.unit} ≈ ${inr(q * i.price)}`;
              })
              .join("\n")}
          </pre>
        ) : (
          <div className="sub">Nothing to refill 🎉</div>
        )}
      </div>
    </>
  );
}
