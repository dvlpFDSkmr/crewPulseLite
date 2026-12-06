import { useState } from "react";
import { getEntry, summary } from "@/lib/progress";
import StatusPill from "./StatusPill";
import type { Checkpoint, Progress, Stage, User } from "@/types";

type Props = {
  stage: Stage;
  checkpoints: Checkpoint[]; // sirf is stage ke
  users: User[];
  progress: Progress[]; // saari entries
  defaultOpen: boolean;
};

export default function StageAccordion({ stage, checkpoints, users, progress, defaultOpen }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  // Is stage ki ginti
  const ids = checkpoints.map((c) => c.id);
  const { done, total } = summary(progress.filter((p) => ids.includes(p.checkpointId)));

  return (
    <section className="card">
      <button className="stage-head" onClick={() => setOpen(!open)}>
        <span>
          {open ? "▼" : "▶"} {stage.name}
        </span>
        <span className="muted">
          {done} of {total} done
        </span>
      </button>

      {open &&
        checkpoints.map((cp) => (
          <div className="row" key={cp.id}>
            <span>{cp.title}</span>
            <span className="pills">
              {users.map((u) => {
                const entry = getEntry(progress, u.id, cp.id);
                if (!entry) return null;
                return (
                  <StatusPill key={u.id} name={u.name} status={entry.status} isFocus={entry.isFocus} />
                );
              })}
            </span>
          </div>
        ))}
    </section>
  );
}