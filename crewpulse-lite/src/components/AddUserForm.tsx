import { useState } from "react";
import { api } from "@/lib/client";

export default function AddUserForm({ onChanged }: { onChanged: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault(); // page reload roko
    setBusy(true);
    setError("");
    try {
      await api("/api/users", "POST", { name, email });
      setName("");
      setEmail("");
      onChanged(); // board dobara load
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form className="card" onSubmit={submit}>
      <strong className="muted">ADD USER</strong>
      <label className="field">
        Name <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="field">
        Email <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <button className="btn btn-primary" disabled={busy}>
        Add user
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
