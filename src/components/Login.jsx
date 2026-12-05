import { useState } from "react";
import { api } from "../api.js";

export default function Login({ onDone }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await api.login(u.trim(), p);
      onDone();
    } catch (ex) {
      setErr(ex.message);
    }
    setBusy(false);
  }

  return (
    <main className="login">
      <h1>☕ Cafe Dhara</h1>
      <form className="card" onSubmit={submit}>
        <label>Username</label>
        <input
          value={u}
          onChange={(e) => setU(e.target.value)}
          autoComplete="username"
        />
        <label style={{ marginTop: 10 }}>Password</label>
        <input
          type="password"
          value={p}
          onChange={(e) => setP(e.target.value)}
          autoComplete="current-password"
        />
        {err && (
          <div className="neg" style={{ marginTop: 8 }}>
            {err}
          </div>
        )}
        <button disabled={busy} style={{ marginTop: 12, width: "100%" }}>
          {busy ? "Logging in… (server may be waking up)" : "Log in"}
        </button>
      </form>
    </main>
  );
}
