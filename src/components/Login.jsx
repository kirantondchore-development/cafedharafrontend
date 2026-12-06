import { useState } from "react";
import { api } from "../api.js";

function PasswordInput({ value, onChange, autoComplete, label }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        aria-label={label}
      />
      <button
        type="button"
        className="eye"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
        title={show ? "Hide password" : "Show password"}
      >
        {show ? "🙈 Hide" : "👁 Show"}
      </button>
    </div>
  );
}

export default function Login({ onDone }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [p2, setP2] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  function switchMode() {
    setMode(signup ? "login" : "signup");
    setErr("");
    setP("");
    setP2("");
  }

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (!u.trim() || !p) return setErr("Enter username and password.");
    if (signup) {
      if (p !== p2) return setErr("Passwords do not match.");
      if (!code.trim()) return setErr("Enter the cafe access code.");
    }
    setBusy(true);
    try {
      if (signup) await api.register(u.trim(), p, code.trim());
      else await api.login(u.trim(), p);
      onDone();
    } catch (ex) {
      setErr(ex.message);
    }
    setBusy(false);
  }

  return (
    <main className="login">
      <h1>☕ Cafe Dhara</h1>
      <div className="sub">{signup ? "Create a new account" : "Log in to your inventory"}</div>
      <form className="card" onSubmit={submit}>
        <label>Username</label>
        <input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" />

        <label style={{ marginTop: 10 }}>Password</label>
        <PasswordInput
          value={p}
          onChange={(e) => setP(e.target.value)}
          autoComplete={signup ? "new-password" : "current-password"}
          label="Password"
        />

        {signup && (
          <>
            <label style={{ marginTop: 10 }}>Confirm password</label>
            <PasswordInput
              value={p2}
              onChange={(e) => setP2(e.target.value)}
              autoComplete="new-password"
              label="Confirm password"
            />
            <label style={{ marginTop: 10 }}>Cafe access code</label>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Ask the owner" autoComplete="off" />
            <div className="hint">Username: 3-30 letters, numbers, dot, dash or underscore. Password: at least 8 characters.</div>
          </>
        )}

        {err && <div className="neg" style={{ marginTop: 8 }}>{err}</div>}

        <button disabled={busy} style={{ marginTop: 12, width: "100%" }}>
          {busy ? "Please wait… (server may be waking up)" : signup ? "Create account" : "Log in"}
        </button>

        <div className="switch">
          {signup ? "Already have an account?" : "New staff member?"}{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); switchMode(); }}>
            {signup ? "Log in" : "Create account"}
          </a>
        </div>
      </form>
    </main>
  );
}
