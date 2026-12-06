import { useState } from "react";
import { api } from "@/lib/client";
import { getFocus, percent } from "@/lib/progress";
import FocusPanel from "./FocusPanel";
import type { Checkpoint, Progress, Stage, User } from "@/types";

type Props = {
  users: User[];
  stages: Stage[];
  checkpoints: Checkpoint[];
  progress: Progress[];
  onChanged: () => void;
};

export default function LiveBoard({ users, stages, checkpoints, progress, onChanged }: Props) {
  // Kis user ka card khula hai (ek hi id, isliye ek khulte hi baaki band)
  const [selectedId, setSelectedId] = useState<number | null>(null);

  async function markDone(userId: number, checkpointId: number) {
    await api("/api/progress", "PATCH", { userId, checkpointId });
    onChanged();
  }

  return (
    <div>
      <h3>Live Board</h3>

      {users.map((u) => {
        const selected = selectedId === u.id;
        const focus = getFocus(progress, u.id);
        const cp = checkpoints.find((c) => c.id === focus?.checkpointId);
        const stage = stages.find((s) => s.id === cp?.stageId);

        return (
          <div key={u.id} className={"live-card" + (selected ? " selected" : "")}>
            {/* onClick sirf head par, taaki andar ke buttons card ko toggle na karein */}
            <div className="live-head" onClick={() => setSelectedId(selected ? null : u.id)}>
              <strong>{u.name}</strong>{" "}
              <span className="muted">{percent(progress.filter((p) => p.userId === u.id))}%</span>
              {cp ? (
                <div>
                  Focusing on: <b>{cp.title}</b> <span className="muted">- {stage?.name}</span>
                </div>
              ) : (
                <div className="muted">No focus set - Click to choose</div>
              )}
            </div>

            {cp && (
              <button className="btn" onClick={() => markDone(u.id, cp.id)}>
                Mark Done
              </button>
            )}

            {selected && (
              <FocusPanel
                userId={u.id}
                stages={stages}
                checkpoints={checkpoints}
                progress={progress}
                onChanged={onChanged}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
