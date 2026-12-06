import { useState } from "react";
import { getEntry } from "@/lib/progress";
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

  // Checkpoint tab "done" jab SAARE users ne use DONE kiya ho
  // (users.length > 0 isliye, warna koi user na ho to sab done dikhta)
  const done = checkpoints.filter(
    (cp) => users.length > 0 && users.every((u) => getEntry(progress, u.id, cp.id)?.status === "DONE"),
  ).length;
  const total = checkpoints.length;

  return (
    <section className="card">
      <button className="stage-head" onClick={() => setOpen(!open)}>
        <span>
          {open ? "➖" : "➕"} Stage : {stage.id}{" "}
          <b>
            <i>{stage.name}</i>
          </b>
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
                return <StatusPill key={u.id} name={u.name} status={entry.status} isFocus={entry.isFocus} />;
              })}
            </span>
          </div>
        ))}
    </section>
  );
}
