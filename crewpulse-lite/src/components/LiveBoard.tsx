import { percentFor, statusOf } from "@/lib/progress";
import type { BoardUser, Stage } from "@/types";

type Props = {
  users: BoardUser[];
  stages: Stage[];
  selectedUserId: number | null;
  onSelect: (id: number | null) => void;
  onChanged: () => void; // Exercise 24 aur 25 mein use hoga
};

export default function LiveBoard({ users, stages, selectedUserId, onSelect }: Props) {
  return (
    <div>
      <h3>Live Board</h3>

      {users.map((u) => {
        const selected = selectedUserId === u.id;

        return (
          <div key={u.id} className={"live-card" + (selected ? " selected" : "")}>
            {/* onClick sirf head par, poore card par nahi (aage ke buttons toggle na karein) */}
            <div className="live-head" onClick={() => onSelect(selected ? null : u.id)}>
              <strong>{u.name}</strong>{" "}
              <span className="muted">{percentFor(stages, u.id)}%</span>

              {u.focus ? (
                <div>
                  Focusing on: <b>{u.focus.title}</b>
                  <span className="muted">
                    {" "}
                    - {u.focus.stageName} - deadline {u.focus.deadline?.slice(0, 10) ?? "none"}{" "}
                  </span>
                  <span
                    className={
                      "pill pill-" +
                      statusOf(stages, u.id, u.focus.checkpointId).toLowerCase()
                    }
                  >
                    {statusOf(stages, u.id, u.focus.checkpointId)}
                  </span>
                </div>
              ) : (
                <div className="muted">No focus set - Click to choose</div>
              )}
            </div>

            {selected && <div className="card">Panel for user {u.id}</div>} {/* temporary */}
          </div>
        );
      })}
    </div>
  );
}