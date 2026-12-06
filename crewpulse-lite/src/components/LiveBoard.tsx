import { useState } from "react";
import { api } from "@/lib/client";
import { percent } from "@/lib/progress";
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
  const [openId, setOpenId] = useState<number | null>(null);

  async function markDone(userId: number, checkpointId: number) {
    await api("/api/progress", "PATCH", { userId: userId, checkpointId: checkpointId });
    onChanged();
  }

  return (
    <div>
      {users.map((u) => {
        const myRows = progress.filter((p) => p.userId === u.id);
        const currentRow = myRows.find((p) => p.isFocus);
        const currentTask = checkpoints.find((c) => c.id === currentRow?.checkpointId);
        const currentStage = stages.find((s) => s.id === currentTask?.stageId);

        return (
          <div key={u.id} className="box">
            <h3>
              {u.name}{" "}
              <span className="small">
                <i style={{ color: "green" }}>{percent(myRows)}%</i> of 100%
              </span>
            </h3>

            <div className="line">
              {currentTask ? (
                <span>
                  Working on: <b>{currentTask.title}</b> <span className="small">({currentStage?.name})</span>
                </span>
              ) : (
                <span className="small">No task chosen</span>
              )}
            </div>

            {/* kaam chal raha hai to sirf Mark Done, nahi to sirf Choose task */}
            {currentTask ? (
              <button onClick={() => markDone(u.id, currentTask.id)}>Mark Done</button>
            ) : (
              <button onClick={() => setOpenId(openId === u.id ? null : u.id)}>Choose task</button>
            )}

            {!currentTask && openId === u.id && (
              <FocusPanel
                userId={u.id}
                stages={stages}
                checkpoints={checkpoints}
                progress={progress}
                onSaved={() => {
                  setOpenId(null);
                  onChanged();
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
