import { useState } from "react";
import FocusPanel from "./FocusPanel";
import { api } from "@/lib/client";
import { percentFor, statusOf } from "@/lib/progress";
import type { BoardUser, Stage } from "@/types";

type Props = {
  users: BoardUser[];
  stages: Stage[];
  selectedUserId: number | null;
  onSelect: (id: number | null) => void;
  onChanged: () => void | Promise<void>;
};

export default function LiveBoard({ users, stages, selectedUserId, onSelect, onChanged }: Props) {
  // Kis user ka task abhi "Done" hua (notice dikhane ke liye)
  const [justDone, setJustDone] = useState<number | null>(null);
  const [error, setError] = useState("");

  // Focus task DONE karo, card kholo, board dobara load karo
  async function markDone(u: BoardUser) {
    if (!u.focus) return;
    setError("");
    try {
      await api("/api/progress", "PATCH", {
        userId: u.id,
        checkpointId: u.focus.checkpointId,
        status: "DONE",
      });
      setJustDone(u.id);
      onSelect(u.id); // card khula rahe, taaki next-task dropdown dikhe
      await onChanged();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div>
      <h3>Live Board</h3>

      {users.map((u) => {
        const selected = selectedUserId === u.id;

        return (
          <div key={u.id} className={"live-card" + (selected ? " selected" : "")}>
            {/* onClick sirf head par. Click par justDone bhi saaf */}
            <div
              className="live-head"
              onClick={() => {
                setJustDone(null);
                onSelect(selected ? null : u.id);
              }}>
              <strong>{u.name}</strong> <span className="muted">{percentFor(stages, u.id)}%</span>
              {u.focus ? (
                <div>
                  Focusing on: <b>{u.focus.title}</b>
                  <span className="muted">
                    {" "}
                    - {u.focus.stageName} - deadline {u.focus.deadline?.slice(0, 10) ?? "none"}{" "}
                  </span>
                  <span className={"pill pill-" + statusOf(stages, u.id, u.focus.checkpointId).toLowerCase()}>
                    {statusOf(stages, u.id, u.focus.checkpointId)}
                  </span>
                </div>
              ) : (
                <div className="muted">No focus set - Click to choose</div>
              )}
            </div>

            {/* Button .live-head ke BAAHAR, taaki click se card toggle na ho */}
            {u.focus && (
              <button className="btn" onClick={() => markDone(u)}>
                Mark Done
              </button>
            )}
            {selected && error && <div className="error">{error}</div>}

            {selected && (
              <>
                {justDone === u.id && <div className="notice">Done. Choose the next task.</div>}
                {/* key badalta hai to dropdown dobara load hota hai, aur finished task list se hat jaata hai */}
                <FocusPanel key={u.id + "-" + (u.focus?.checkpointId ?? "none")} userId={u.id} onChanged={onChanged} />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
