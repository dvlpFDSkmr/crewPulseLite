import { useState } from "react";
import { api } from "@/lib/client";
import type { Checkpoint, Progress, Stage } from "@/types";

type Props = {
  userId: number;
  stages: Stage[];
  checkpoints: Checkpoint[];
  progress: Progress[];
  onSaved: () => void;
};

export default function FocusPanel({ userId, stages, checkpoints, progress, onSaved }: Props) {
  const [choice, setChoice] = useState("");
  const pendingIds = progress
    .filter((p) => p.userId === userId && p.status === "PENDING")
    .map((p) => p.checkpointId);

  async function save() {
    await api("/api/progress", "PATCH", {
      userId: userId,
      checkpointId: Number(choice),
      focus: true,
    });
    onSaved();
  }

  return (
    <div className="line" style={{ marginTop: 10 }}>
      <select value={choice} onChange={(e) => setChoice(e.target.value)}>
        <option value="">Choose a task...</option>

        {stages.map((s) => {
          // is stage ke wahi checkpoints jo pending hain
          const tasks = checkpoints.filter((c) => c.stageId === s.id && pendingIds.includes(c.id));
          if (tasks.length === 0) return null;

          // <optgroup label=stage> groups options visually. value is the checkpoint id.
          return (
            <optgroup key={s.id} label={s.name}>
              {tasks.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </optgroup>
          );
        })}
      </select>{" "}
      <button disabled={!choice} onClick={save}>
        Save
      </button>
    </div>
  );
}