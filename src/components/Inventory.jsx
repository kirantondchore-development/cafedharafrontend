import { useState } from "react";
import { api } from "../api.js";
import { CATS, ST, inr, num } from "../utils.js";

const blank = { name: "", category: "frozen", unit: "", full_stock: "", refill_level: "", price: "" };

function ItemCard({ item: i, run }) {
  const [use, setUse] = useState("");
  const [act, setAct] = useState("");
  const pct = Math.min(100, Math.max(0, (i.current / i.full_stock) * 100));
  const diff = i.actual === null ? null : num(i.actual - i.system_remaining);

  return (
    <div className={`item ${i.status}`}>
      <div className="top">
        <span><span className="name">{i.name}</span><span className="cat">{CATS[i.category]}</span></span>
        <span className="badge">{i.current <= 0 ? "OUT OF STOCK" : ST[i.status].label}</span>
      </div>
      <div className="bar"><i style={{ width: pct + "%" }} /></div>
      <div className="grid">
        <div><span>Full stock</span><b>{num(i.full_stock)} {i.unit}</b></div>
        <div><span>Price</span><b>{inr(i.price)}/{i.unit}</b></div>
        <div><span>Used</span><b>{num(i.used)}</b></div>
        <div><span>System remaining</span><b>{num(i.system_remaining)}</b></div>
        <div>
          <span>Actual (diff)</span>
          {diff === null ? <b>–</b> : <><b>{num(i.actual)}</b> <b className={diff < 0 ? "neg" : diff > 0 ? "pos" : ""}>({diff > 0 ? "+" : ""}{diff})</b></>}
        </div>
      </div>
      <div className="act">
        <input type="number" min="0" placeholder="Used" value={use} onChange={(e) => setUse(e.target.value)} />
        <button onClick={() => run(() => api.use(i.id, use), () => setUse(""))}>Log used</button>
        <input type="number" min="0" placeholder="Actual" value={act} onChange={(e) => setAct(e.target.value)} />
        <button className="ghost" onClick={() => run(() => api.count(i.id, act), () => setAct(""))}>Set actual</button>
        <button onClick={() => run(() => api.refill(i.id))}>Refilled</button>
        <button className="del" onClick={() => confirm(`Delete ${i.name}?`) && run(() => api.remove(i.id))}>Delete</button>
      </div>
    </div>
  );
}

export default function Inventory({ items, reload }) {
  const [form, setForm] = useState(blank);
  const [cat, setCat] = useState("all");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function run(action, after) {
    try {
      await action();
      after?.();
      await reload();
    } catch (e) {
      alert(e.message);
    }
  }

  function add() {
    const full = parseFloat(form.full_stock);
    if (!form.name.trim() || !(full > 0)) return alert("Enter a name and full stock amount.");
    const min = parseFloat(form.refill_level);
    run(
      () =>
        api.create({
          name: form.name.trim(),
          category: form.category,
          unit: form.unit.trim() || "pcs",
          full_stock: full,
          refill_level: isNaN(min) ? Math.round(full * 0.2) : min,
          price: parseFloat(form.price) || 0,
        }),
      () => setForm({ ...blank, category: form.category })
    );
  }

  const shown = items.filter((i) => cat === "all" || i.category === cat);

  return (
    <>
      <div className="card">
        <div className="add">
          <div><label>Material name</label><input value={form.name} onChange={set("name")} placeholder="e.g. Frozen fries" /></div>
          <div>
            <label>Category</label>
            <select value={form.category} onChange={set("category")}>
              {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div><label>Unit</label><input value={form.unit} onChange={set("unit")} placeholder="kg, L, pcs" /></div>
          <div><label>Full stock</label><input type="number" min="1" value={form.full_stock} onChange={set("full_stock")} /></div>
          <div><label>Refill at</label><input type="number" min="0" value={form.refill_level} onChange={set("refill_level")} /></div>
          <div><label>Price/unit ₹</label><input type="number" min="0" value={form.price} onChange={set("price")} /></div>
          <button onClick={add}>Add</button>
        </div>
      </div>

      <div className="chips">
        {["all", ...Object.keys(CATS)].map((k) => (
          <button key={k} className={cat === k ? "on" : ""} onClick={() => setCat(k)}>{k === "all" ? "All" : CATS[k]}</button>
        ))}
      </div>

      {shown.length ? shown.map((i) => <ItemCard key={i.id} item={i} run={run} />) : <div className="empty">No items here.</div>}
    </>
  );
}
