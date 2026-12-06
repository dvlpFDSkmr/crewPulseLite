import { useState } from "react";
import { api } from "@/lib/client";

export default function AddStageForm({ onChanged }: { onChanged: () => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/stages", "POST", { name });
      setName("");
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form className="card" onSubmit={submit}>
      <strong className="muted">ADD STAGE</strong>
      <label className="field">
        Name <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <button className="btn btn-primary" disabled={busy}>
        Add stage
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}