import { useState } from "react";
import { api } from "@/lib/client";
import { useSubmit } from "@/lib/useSubmit";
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
  const { busy, error, run } = useSubmit(onChanged);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    run(async () => {
      await api("/api/checkpoints", "POST", { stageId: Number(stageId), title });
      setTitle(""); // stage wahi rehne do
    });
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