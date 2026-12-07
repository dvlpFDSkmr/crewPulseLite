import { useState } from "react";
import type { Checkpoint, Progress, Stage, User } from "@/types";

type Props = {
  stage: Stage;
  checkpoints: Checkpoint[];
  users: User[];
  progress: Progress[];
};

export default function StageAccordion({ stage, checkpoints, users, progress }: Props) {
  // false = band, true = khula
  const [open, setOpen] = useState(false);

  // doncCount when all users finished checkpoints, 1 row all users should finish a CP 
  let doneCount = 0;
  for (const cp of checkpoints) {
    // For every checkpoint in this stage, collect its progress rows. It counts as done only when the list is not empty & every row is DONE. So with 3 users, a checkpoint is done only after all 3 finish it.
    const rows = progress.filter((p) => p.checkpointId === cp.id);
    if (rows.length > 0 && rows.every((p) => p.status === "DONE")) {
      doneCount++;
    }
  }

  return (
    <div className="stage">
      <button className="stage-button" onClick={() => setOpen(!open)}>
        {open ? "-" : "+"} {stage.name}{" "}
        <span className="small">
          ({doneCount} of {checkpoints.length} done)
        </span>
      </button>

      {open && (
        <div className="stage-body">
          {checkpoints.map((cp) => (
            <div key={cp.id} className="row">
              <b>{cp.title}</b>

              <div className="users">
                {users.map((u) => {
                  const row = progress.find((p) => p.userId === u.id && p.checkpointId === cp.id);
                  if (!row) return null;

                  // done: ✅ name, in progress: ⏳ name, not done: name (TBD)
                  if (row.status === "DONE") {
                    return (
                      <span key={u.id} className="user done">
                        ✅ {u.name}
                      </span>
                    );
                  }

                  if (row.isFocus) {
                    return (
                      <span key={u.id} className="user inprogress">
                        ⏳ {u.name}
                      </span>
                    );
                  }

                  return (
                    <span key={u.id} className="user notdone">
                      {u.name} <small>(TBD)</small>
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}