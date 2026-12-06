import { useState } from "react";
import { api } from "@/lib/client";
import { useSubmit } from "@/lib/useSubmit";
import { getEntry, getFocus, statusOf, summary } from "@/lib/progress";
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
    run(() => api("/api/progress", "PATCH", { userId, checkpointId, done: true }));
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
        const { pct } = summary(progress.filter((p) => p.userId === u.id));

        return (
          <div key={u.id} className={"live-card" + (selected ? " selected" : "")}>
            {/* onClick sirf head par, taaki andar ke buttons card ko toggle na karein */}
            <div className="live-head" onClick={() => setSelectedId(selected ? null : u.id)}>
              <strong>{u.name}</strong> <span className="muted">{pct}%</span>
              {focus && cp ? (
                <div>
                  Focusing on: <b>{cp.title}</b>
                  <span className="muted">
                    {" "}
                    - {stage?.name} - deadline {focus.deadline?.slice(0, 10) ?? "none"}{" "}
                  </span>
                  <span className={"pill pill-" + statusOf(focus).toLowerCase()}>{statusOf(focus)}</span>
                </div>
              ) : (
                <div className="muted">No focus set - Click to choose</div>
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
