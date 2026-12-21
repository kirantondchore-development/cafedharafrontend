import { useCallback, useEffect, useState } from "react";
import { AuthError, api, getToken, setToken } from "./api.js";
import Login from "./components/Login.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Inventory from "./components/Inventory.jsx";
import Report from "./components/Report.jsx";

const TABS = [
  ["dash", "Dashboard"],
  ["inv", "Inventory"],
  ["rep", "Monthly report"],
];

export default function App() {
  const [authed, setAuthed] = useState(!!getToken());
  const [tab, setTab] = useState("dash");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      setItems(await api.list());
      setError("");
    } catch (e) {
      if (e instanceof AuthError) setAuthed(false);
      else
        setError(
          "Cannot reach the server. On the free plan it may be waking up – wait a minute and retry.",
        );
    }
  }, []);

  const patchItem = useCallback((it) => setItems((l) => l.map((x) => (x.id === it.id ? it : x))), []);

  useEffect(() => {
    if (!authed) return;
    setLoading(true);
    reload().finally(() => setLoading(false));
  }, [authed, reload]);

  if (!authed) return <Login onDone={() => setAuthed(true)} />;

  return (
    <main>
      <div className="head">
        <div>
          <h1>☕ Cafe Dhara</h1>
          <div className="sub">
            🟢 Full · 🟡 In use · 🔴 Out of stock / refill
          </div>
        </div>
        <button
          className="ghost"
          onClick={() => {
            setToken(null);
            setAuthed(false);
          }}
        >
          Log out
        </button>
      </div>

      <div className="tabs">
        {TABS.map(([k, label]) => (
          <button
            key={k}
            className={tab === k ? "on" : ""}
            onClick={() => setTab(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="card neg">
          {error} <button onClick={reload}>Retry</button>
        </div>
      )}
      {loading ? (
        <div className="card">
          Loading… (the free server can take up to a minute to wake up)
        </div>
      ) : (
        <>
          {tab === "dash" && <Dashboard items={items} />}
          {tab === "inv" && <Inventory items={items} reload={reload} patchItem={patchItem} />}
          {tab === "rep" && <Report />}
        </>
      )}
    </main>
  );
}
