import { useState } from "react";
import { api } from "../api.js";
import { CATS, ST, fmt, hasPack, inr, num } from "../utils.js";

const r2 = (x) => Math.round(x * 100) / 100;
const n3 = (x) => Math.round(x * 1000) / 1000;
const blank = { name: "", category: "frozen", unit: "", pack_size: "1", step: "0.5", packs: "", refill_packs: "", price: "" };

// stored quantities are in the base unit (kg, L, pcs); the form works in packs
function toForm(i) {
  const ps = Number(i.pack_size) || 1;
  return {
    name: i.name,
    category: i.category,
    unit: i.unit,
    pack_size: String(n3(ps)),
    step: String(n3(Number(i.step) || 0.5)),
    packs: String(n3(i.full_stock / ps)),
    refill_packs: String(n3(i.refill_level / ps)),
    price: String(i.price),
  };
}

function toPayload(f) {
  const ps = parseFloat(f.pack_size);
  const packs = parseFloat(f.packs);
  const rp = parseFloat(f.refill_packs);
  const step = parseFloat(f.step);
  if (!f.name.trim()) throw new Error("Enter the material name.");
  if (!(ps > 0)) throw new Error("Pack size must be greater than 0 (use 1 if not sold in packs).");
  if (!(packs > 0)) throw new Error("Enter how many packs make full stock.");
  if (!(step > 0)) throw new Error("Step for the + / - buttons must be greater than 0.");
  return {
    name: f.name.trim(),
    category: f.category,
    unit: f.unit.trim() || "pcs",
    pack_size: ps,
    step,
    full_stock: r2(packs * ps),
    refill_level: r2((isNaN(rp) ? packs * 0.2 : rp) * ps),
    price: parseFloat(f.price) || 0,
  };
}

function ItemForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [f, setF] = useState(initial);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ps = parseFloat(f.pack_size);
  const packs = parseFloat(f.packs);
  const unit = f.unit.trim() || "pcs";

  function submit() {
    let payload;
    try {
      payload = toPayload(f);
    } catch (e) {
      return alert(e.message);
    }
    onSubmit(payload);
  }

  return (
    <div className="add2">
      <div><label>Material name</label><input value={f.name} onChange={set("name")} placeholder="e.g. Fries" /></div>
      <div>
        <label>Category</label>
        <select value={f.category} onChange={set("category")}>
          {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div><label>Unit</label><input value={f.unit} onChange={set("unit")} placeholder="kg, L, pcs" /></div>
      <div><label>Pack size ({unit} per pack)</label><input type="number" min="0" step="any" value={f.pack_size} onChange={set("pack_size")} /></div>
      <div><label>Packs at full stock</label><input type="number" min="0" step="any" value={f.packs} onChange={set("packs")} /></div>
      <div><label>Refill at (packs)</label><input type="number" min="0" step="any" value={f.refill_packs} onChange={set("refill_packs")} /></div>
      <div><label>+ / − step ({unit})</label><input type="number" min="0" step="any" value={f.step} onChange={set("step")} /></div>
      <div><label>Price per pack ₹</label><input type="number" min="0" step="any" value={f.price} onChange={set("price")} /></div>
      {ps > 0 && packs > 0 && (
        <div className="hint full">
          Full stock = {num(packs)} packs × {num(ps)} {unit} = <b>{r2(packs * ps)} {unit}</b>
        </div>
      )}
      <div className="btns full">
        <button onClick={submit}>{submitLabel}</button>
        {onCancel && <button className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </div>
  );
}

function ItemCard({ item: i, run, patchItem }) {
  const [use, setUse] = useState("");
  const [act, setAct] = useState("");
  const [mode, setMode] = useState("unit"); // "unit" | "pack"
  const [editing, setEditing] = useState(false);
  const ps = Number(i.pack_size) || 1;
  const mult = mode === "pack" ? ps : 1;
  const pct = Math.min(100, Math.max(0, (i.current / i.full_stock) * 100));
  const diff = i.actual === null ? null : num(i.actual - i.system_remaining);
  const packed = hasPack(i);
  const step = Number(i.step) || 0.5;

  async function nudge(sign) {
    try {
      patchItem(await api.adjust(i.id, sign * step));
    } catch (e) {
      alert(e.message);
    }
  }

  if (editing)
    return (
      <div className="item">
        <div className="name" style={{ marginBottom: 10 }}>Edit {i.name}</div>
        <ItemForm
          initial={toForm(i)}
          submitLabel="Save changes"
          onCancel={() => setEditing(false)}
          onSubmit={(payload) => run(() => api.update(i.id, payload), () => setEditing(false))}
        />
        <div className="hint">Used and actual quantities stay as they are (in {i.unit}).</div>
      </div>
    );

  function logUsed() {
    const v = parseFloat(use);
    if (!(v > 0)) return alert("Enter the quantity used.");
    run(() => api.use(i.id, r2(v * mult)), () => setUse(""));
  }
  function setActual() {
    const v = parseFloat(act);
    if (isNaN(v) || v < 0) return alert("Enter the actual counted quantity.");
    run(() => api.count(i.id, r2(v * mult)), () => setAct(""));
  }

  return (
    <div className={`item ${i.status}`}>
      <div className="top">
        <span><span className="name">{i.name}</span><span className="cat">{CATS[i.category]}</span></span>
        <span className="badge">{i.current <= 0 ? "OUT OF STOCK" : ST[i.status].label}</span>
      </div>
      <div className="bar"><i style={{ width: pct + "%" }} /></div>
      <div className="stepper">
        <button className="step minus" onClick={() => nudge(-1)}>− {num(step)}</button>
        <div className="qty"><b>{fmt(i, i.current)}</b></div>
        <button className="step plus" onClick={() => nudge(1)}>+ {num(step)}</button>
      </div>
      <div className="grid">
        <div>
          <span>Full stock</span>
          <b>{num(i.full_stock)} {i.unit}</b>
          {packed && <small>{num(i.full_stock / ps)} packs × {num(ps)} {i.unit}</small>}
        </div>
        <div><span>Price</span><b>{inr(i.price)}/{packed ? "pack" : i.unit}</b></div>
        <div><span>Used</span><b>{num(Math.max(0, i.used))} {i.unit}</b></div>
        <div><span>System remaining</span><b>{fmt(i, i.system_remaining)}</b></div>
        <div>
          <span>Actual (diff)</span>
          {diff === null ? <b>–</b> : <><b>{fmt(i, i.actual)}</b> <b className={diff < 0 ? "neg" : diff > 0 ? "pos" : ""}>({diff > 0 ? "+" : ""}{diff})</b></>}
        </div>
      </div>
      <div className="act">
        <input type="number" min="0" step="any" placeholder="Used" value={use} onChange={(e) => setUse(e.target.value)} />
        <button onClick={logUsed}>Log used</button>
        <input type="number" min="0" step="any" placeholder="Actual" value={act} onChange={(e) => setAct(e.target.value)} />
        {packed && (
          <select value={mode} onChange={(e) => setMode(e.target.value)} title="Unit for Used / Actual">
            <option value="unit">{i.unit}</option>
            <option value="pack">packs</option>
          </select>
        )}
        <button className="ghost" onClick={setActual}>Set actual</button>
        <button onClick={() => run(() => api.refill(i.id))}>Refilled</button>
        <button className="ghost" onClick={() => setEditing(true)}>Edit</button>
        <button className="del" onClick={() => confirm(`Delete ${i.name}?`) && run(() => api.remove(i.id))}>Delete</button>
      </div>
    </div>
  );
}

export default function Inventory({ items, reload, patchItem }) {
  const [cat, setCat] = useState("all");
  const [formKey, setFormKey] = useState(0);

  async function run(action, after) {
    try {
      await action();
      after?.();
      await reload();
    } catch (e) {
      alert(e.message);
    }
  }

  const shown = items.filter((i) => cat === "all" || i.category === cat);

  return (
    <>
      <div className="card">
        <h2>Add new item</h2>
        <div className="sub">Example: unit <b>kg</b>, pack size <b>2.5</b>, packs at full stock <b>12</b> → shows <b>30 kg</b>. Not sold in packs? Keep pack size 1.</div>
        <ItemForm
          key={formKey}
          initial={blank}
          submitLabel="Add item"
          onSubmit={(payload) => run(() => api.create(payload), () => setFormKey((k) => k + 1))}
        />
      </div>

      <div className="chips">
        {["all", ...Object.keys(CATS)].map((k) => (
          <button key={k} className={cat === k ? "on" : ""} onClick={() => setCat(k)}>{k === "all" ? "All" : CATS[k]}</button>
        ))}
      </div>

      {shown.length ? shown.map((i) => <ItemCard key={i.id} item={i} run={run} patchItem={patchItem} />) : <div className="empty">No items here.</div>}
    </>
  );
}
