import { useState } from "react";
import { api } from "@/lib/client";
import { useSubmit } from "@/lib/useSubmit";
import type { Checkpoint, Progress, Stage } from "@/types";

type Props = {
  userId: number;
  stages: Stage[];
  checkpoints: Checkpoint[];
  progress: Progress[];
  onChanged: () => void | Promise<void>;
};

export default function FocusPanel({ userId, stages, checkpoints, progress, onChanged }: Props) {
  const [choice, setChoice] = useState("");
  const { busy, error, run } = useSubmit(onChanged);

  // Is user ke PENDING checkpoints ki ids (API ki zaroorat nahi, data pehle se hai)
  const pendingIds = progress
    .filter((p) => p.userId === userId && p.status === "PENDING")
    .map((p) => p.checkpointId);

  function save() {
    run(async () => {
      await api("/api/progress", "PATCH", { userId, checkpointId: Number(choice), focus: true });
      setChoice("");
    });
  }

  return (
    <div>
      <select className="field" value={choice} onChange={(e) => setChoice(e.target.value)}>
        <option value="">Choose a task...</option>
        {stages.map((s) => {
          const list = checkpoints.filter((c) => c.stageId === s.id && pendingIds.includes(c.id));
          if (list.length === 0) return null; // khaali stage mat dikhao
          return (
            <optgroup key={s.id} label={s.name}>
              {list.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </optgroup>
          );
        })}
      </select>
      <button className="btn btn-primary" disabled={!choice || busy} onClick={save}>
        Save Focus
      </button>
      {error && <div className="error">{error}</div>}
    </div>
  );
}