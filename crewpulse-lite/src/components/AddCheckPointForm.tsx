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
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      // stageId is string has to be converted to number
      await api("/api/checkpoints", "POST", { stageId: Number(stageId), title });
      setTitle("");
      setError("");
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="line" onSubmit={submit}>
      <b>Checkpoint</b>
      <select required value={stageId} onChange={(e) => setStageId(e.target.value)}>
        {/* Checkpoint dropdiwn */}
        <option value="">stage</option>
        {stages.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>{" "}
      <input placeholder="title" value={title} onChange={(e) => setTitle(e.target.value)} required />{" "}
      <button>Add</button>
      {error && <span className="error">{error}</span>}
    </form>
  );
}