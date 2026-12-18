import { useEffect, useState } from "react";
import { api } from "./api";
import AuthForm from "./AuthForm";

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still checking

  useEffect(() => {
    api("/auth/me").then(setUser).catch(() => setUser(null));
  }, []);

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
  }

  if (user === undefined) return <p>Loading…</p>;
  if (!user) return <AuthForm onLogin={setUser} />;

  return (
    <main>
      <h1>Job Tracker</h1>
      <p>Logged in as {user.email}</p>
      <button onClick={logout}>Log out</button>
    </main>
  );
}