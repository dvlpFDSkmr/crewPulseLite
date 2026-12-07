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
  // which card has a dropdown, using one state for whole list, opening one closes all
  const [openId, setOpenId] = useState<number | null>(null);

  // patch w/o focus
  async function markDone(userId: number, checkpointId: number) {
    await api("/api/progress", "PATCH", { userId: userId, checkpointId: checkpointId });
    onChanged();
  }

  return (
    <div>
      {users.map((u) => {
        // user progress row
        const myRows = progress.filter((p) => p.userId === u.id);
        // deriving cuurentStage from Task(has that ckp id) and task from row
        const currentRow = myRows.find((p) => p.isFocus);
        const currentTask = checkpoints.find((c) => c.id === currentRow?.checkpointId);
        const currentStage = stages.find((s) => s.id === currentTask?.stageId);

        return (
          <div key={u.id} className="box">
            {/* header showing % CKPs done on focused row */}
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

            {/*If a task is in focus show only Mark Done, otherwise only Choose task (toggle). */}
            {currentTask ? (
              <button onClick={() => markDone(u.id, currentTask.id)}>Mark Done</button>
            ) : (
              <button onClick={() => setOpenId(openId === u.id ? null : u.id)}>Choose task</button>
            )}

            {/* Panel shows only when no task is in focus and this card is the open one. onSaved closes it and reloads. */}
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
