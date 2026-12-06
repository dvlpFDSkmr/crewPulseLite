import { Fragment, useState } from "react";
import StatusPill from "./StatusPill";
import DeadlineEditor from "./DeadlineEditor";
import { countPills } from "@/lib/progress";
import type { BoardUser, Checkpoint, Stage } from "@/types";

type Props = {
  stage: Stage;
  users: BoardUser[];
  defaultOpen: boolean;
  onPillClick: (userId: number, checkpoint: Checkpoint) => void;
  editing: { userId: number; checkpointId: number } | null;
  onSaveDeadline: (value: string | null) => void | Promise<void>;
  onCancelEdit: () => void;
};

export default function StageAccordion({
  stage,
  users,
  defaultOpen,
  onPillClick,
  editing,
  onSaveDeadline,
  onCancelEdit,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const { done, total } = countPills([stage]);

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
        stage.checkpoints.map((cp) => {
          // Editor sirf us checkpoint ki row ke neeche dikhega jo edit ho raha hai
          const editUser = editing?.checkpointId === cp.id ? users.find((u) => u.id === editing.userId) : null;
          const editEntry = editUser ? cp.progress.find((p) => p.userId === editUser.id) : null;

          return (
            <Fragment key={cp.id}>
              <div className="row">
                <span>{cp.title}</span>
                <span className="pills">
                  {users.map((u) => {
                    const entry = cp.progress.find((p) => p.userId === u.id);
                    if (!entry) return null;
                    return (
                      <StatusPill
                        key={u.id}
                        name={u.name}
                        status={entry.status}
                        isFocus={entry.isFocus}
                        onClick={() => onPillClick(u.id, cp)}
                      />
                    );
                  })}
                </span>
              </div>

              {editUser && editEntry && (
                <DeadlineEditor
                  key={editUser.id} // doosre user par click karo to editor fresh khule
                  label={editUser.name + " - " + cp.title}
                  initial={editEntry.deadline}
                  onSave={onSaveDeadline}
                  onCancel={onCancelEdit}
                />
              )}
            </Fragment>
          );
        })}
    </section>
  );
}
