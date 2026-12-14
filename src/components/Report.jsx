import { useEffect, useState } from "react";
import { api } from "../api.js";
import { CATS, inr, num } from "../utils.js";

export default function Report() {
  const [month, setMonth] = useState("");
  const [rank, setRank] = useState("q");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.report(month).then((d) => { setData(d); setErr(""); }).catch((e) => setErr(e.message));
  }, [month]);

  if (err) return <div className="card neg">{err}</div>;
  if (!data) return <div className="card">Loading…</div>;

  const rows = [...data.rows].sort((a, b) => (rank === "c" ? b.cost - a.cost : b.quantity - a.quantity));
  const mx = Math.max(1, ...rows.map((r) => (rank === "c" ? r.cost : r.quantity)));
  const byCat = {};
  rows.forEach((r) => (byCat[r.category] = (byCat[r.category] || 0) + r.cost));

  function copy() {
    const text =
      `Cafe usage report ${data.month}\n` +
      rows.map((r, i) => `${i + 1}. ${r.name} – ${num(r.quantity)} ${r.unit} @ ₹${r.price} = ${inr(r.cost)}`).join("\n") +
      `\nTotal: ${inr(data.total_cost)}`;
    navigator.clipboard?.writeText(text).then(() => alert("Report copied"), () => prompt("Copy:", text));
  }

  return (
    <div className="card">
      <div className="rep">
        <div>
          <label>Month</label>
          <select value={data.month} onChange={(e) => setMonth(e.target.value)}>
            {data.months.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label>Rank by</label>
          <select value={rank} onChange={(e) => setRank(e.target.value)}>
            <option value="q">Quantity used</option>
            <option value="c">Cost (₹)</option>
          </select>
        </div>
        <button className="ghost" onClick={copy}>Copy report</button>
        <button className="ghost" onClick={() => window.print()}>Print</button>
      </div>

      {!rows.length ? (
        <div className="empty">No usage logged for this month.</div>
      ) : (
        <>
          <div className="kpi">
            <div>Total spend on used items<b>{inr(data.total_cost)}</b></div>
            <div>Items used<b>{rows.length}</b></div>
            <div>Top item<b>{rows[0].name}</b></div>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr><th>#</th><th>Item</th><th>Category</th><th className="n">Used</th><th className="n">Price</th><th className="n">Cost</th><th style={{ width: 120 }} /></tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td><td>{r.name}</td><td>{CATS[r.category]}</td>
                    <td className="n">{num(r.quantity)} {r.unit}{r.pack_size !== 1 ? ` (${num(r.quantity / r.pack_size)} packs)` : ""}</td>
                    <td className="n">{inr(r.price)}/{r.pack_size !== 1 ? "pack" : r.unit}</td>
                    <td className="n"><b>{inr(r.cost)}</b></td>
                    <td><div className="hb" style={{ width: ((rank === "c" ? r.cost : r.quantity) / mx) * 100 + "%" }} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2 style={{ marginTop: 14 }}>By category</h2>
          {Object.keys(byCat).map((k) => <div key={k}>{CATS[k]}: <b>{inr(byCat[k])}</b></div>)}
        </>
      )}
    </div>
  );
}
