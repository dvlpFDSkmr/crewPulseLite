import { Fragment, useState } from "react";
import { api } from "@/lib/client";
import { getEntry, statusOf, summary } from "@/lib/progress";
import StatusPill from "./StatusPill";
import DeadlineEditor from "./DeadlineEditor";
import type { Checkpoint, Progress, Stage, User } from "@/types";

type Props = {
  stage: Stage;
  checkpoints: Checkpoint[]; // sirf is stage ke
  users: User[];
  progress: Progress[]; // saari entries
  defaultOpen: boolean;
  onChanged: () => void | Promise<void>;
};

export default function StageAccordion({
  stage,
  checkpoints,
  users,
  progress,
  defaultOpen,
  onChanged,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);
  // Kaunsi pill ka deadline edit ho raha hai
  const [editing, setEditing] = useState<{ userId: number; checkpointId: number } | null>(null);

  // Is stage ki ginti
  const ids = checkpoints.map((c) => c.id);
  const { done, total } = summary(progress.filter((p) => ids.includes(p.checkpointId)));

  async function saveDeadline(value: string | null) {
    if (!editing) return;
    await api("/api/progress", "PATCH", { ...editing, deadline: value });
    setEditing(null);
    await onChanged();
  }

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
        checkpoints.map((cp) => {
          const editUser = editing?.checkpointId === cp.id ? users.find((u) => u.id === editing.userId) : null;

          return (
            <Fragment key={cp.id}>
              <div className="row">
                <span>{cp.title}</span>
                <span className="pills">
                  {users.map((u) => {
                    const entry = getEntry(progress, u.id, cp.id);
                    if (!entry) return null;
                    const status = statusOf(entry);
                    return (
                      <StatusPill
                        key={u.id}
                        name={u.name}
                        status={status}
                        isFocus={entry.isFocus}
                        // DONE pill par click se kuch nahi hota
                        onClick={() => status !== "DONE" && setEditing({ userId: u.id, checkpointId: cp.id })}
                      />
                    );
                  })}
                </span>
              </div>

              {editUser && (
                <DeadlineEditor
                  key={editUser.id}
                  label={editUser.name + " - " + cp.title}
                  initial={getEntry(progress, editUser.id, cp.id)?.deadline ?? null}
                  onSave={saveDeadline}
                  onCancel={() => setEditing(null)}
                />
              )}
            </Fragment>
          );
        })}
    </section>
  );
}