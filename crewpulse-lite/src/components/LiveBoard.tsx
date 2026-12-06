import { useState } from "react";
import { api } from "@/lib/client";
import { useSubmit } from "@/lib/useSubmit";
import { getFocus, percent } from "@/lib/progress";
import FocusPanel from "./FocusPanel";
import type { Checkpoint, Progress, Stage, User } from "@/types";

type Props = {
  users: User[];
  stages: Stage[];
  checkpoints: Checkpoint[];
  progress: Progress[];
  onChanged: () => void | Promise<void>;
};

export default function LiveBoard({ users, stages, checkpoints, progress, onChanged }: Props) {
  // Kis user ka card khula hai (ek hi id, isliye ek khulte hi baaki band)
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { error, run } = useSubmit(onChanged);

  function markDone(userId: number, checkpointId: number) {
    run(() => api("/api/progress", "PATCH", { userId, checkpointId }));
  }

  return (
    <div>
      <h3>Live Board</h3>
      {error && <div className="error">{error}</div>}

      {users.map((u) => {
        const selected = selectedId === u.id;
        const focus = getFocus(progress, u.id);
        const cp = focus && checkpoints.find((c) => c.id === focus.checkpointId);
        const stage = cp && stages.find((s) => s.id === cp.stageId);
        const pct = percent(progress.filter((p) => p.userId === u.id));

        return (
          <div key={u.id} className={"live-card" + (selected ? " selected" : "")}>
            {/* onClick sirf head par, taaki andar ke buttons card ko toggle na karein */}
            <div className="live-head" onClick={() => setSelectedId(selected ? null : u.id)}>
              <strong>{u.name}</strong>
              <div className="muted">
                <b>Total Progress :</b> {pct}%
              </div>
              <br />

              {focus && cp ? (
                <div>
                  Focusing on: <b>{cp.title}</b>
                  <span className="muted"> - {stage?.name}</span>
                </div>
              ) : (
                <div className="muted">Click to choose</div>
              )}
            </div>

            {focus && (
              <button className="btn" onClick={() => markDone(u.id, focus.checkpointId)}>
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
