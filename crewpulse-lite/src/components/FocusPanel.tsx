import { useState } from "react";
import { api } from "@/lib/client";
import type { Checkpoint, Progress, Stage } from "@/types";

type Props = {
  userId: number;
  stages: Stage[];
  checkpoints: Checkpoint[];
  progress: Progress[];
  onChanged: () => void;
};

export default function FocusPanel({ userId, stages, checkpoints, progress, onChanged }: Props) {
  const [choice, setChoice] = useState("");

  // Is user ke PENDING checkpoints ki ids
  const pendingIds = progress
    .filter((p) => p.userId === userId && p.status === "PENDING")
    .map((p) => p.checkpointId);

  async function save() {
    await api("/api/progress", "PATCH", { userId, checkpointId: Number(choice), focus: true });
    setChoice("");
    onChanged();
  }

  return (
    <div>
      <select className="field" value={choice} onChange={(e) => setChoice(e.target.value)}>
        <option value="">Choose a task...</option>
        {stages.map((s) => (
          <optgroup key={s.id} label={s.name}>
            {checkpoints
              .filter((c) => c.stageId === s.id && pendingIds.includes(c.id))
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      <button className="btn btn-primary" disabled={!choice} onClick={save}>
        Save Focus
      </button>
    </div>
  );
}