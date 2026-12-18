import { useState } from "react";
import { api } from "./api";

export default function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isLogin = mode === "login";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      onLogin(await api(`/auth/${mode}`, { method: "POST", body: { email, password } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>{isLogin ? "Log in" : "Sign up"}</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />

        <label htmlFor="password">Password</label>
        <input id="password" type="password" minLength={8} required
          autoComplete={isLogin ? "current-password" : "new-password"}
          value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Please wait…" : isLogin ? "Log in" : "Sign up"}
        </button>
      </form>
      <button type="button" className="link"
        onClick={() => { setMode(isLogin ? "signup" : "login"); setError(""); }}>
        {isLogin ? "No account? Sign up" : "Have an account? Log in"}
      </button>
    </main>
  );
}