import { useState } from "react";
import { api } from "@/lib/client";
import type { Stage } from "@/types";

export default function AddCheckpointForm({
  stages,
  onChanged,
}: {
  stages: Stage[];
  onChanged: () => void;
}) {
  const [stageId, setStageId] = useState("");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/checkpoints", "POST", { stageId: Number(stageId), title });
      setTitle(""); // stage wahi rehne do, agle checkpoint ke liye aasani
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form className="card" onSubmit={submit}>
      <strong className="muted">ADD CHECKPOINT</strong>
      <label className="field">
        Stage
        <select required value={stageId} onChange={(e) => setStageId(e.target.value)}>
          <option value="">Choose stage</option>
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Title <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>
      <button className="btn btn-primary" disabled={busy}>
        Add checkpoint
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}