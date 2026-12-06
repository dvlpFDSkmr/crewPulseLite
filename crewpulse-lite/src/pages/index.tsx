import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { countPills, percent } from "@/lib/progress";
import type { Board, Checkpoint } from "@/types";
import AddUserForm from "@/components/AddUserForm";
import AddStageForm from "@/components/AddStageForm";
import AddCheckpointForm from "@/components/AddCheckPointForm";
import StageAccordion from "@/components/StageAccordion";
import LiveBoard from "@/components/LiveBoard";

export default function Home() {
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<{ userId: number; checkpointId: number } | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  async function load() {
    try {
      setBoard(await api<Board>("/api/board"));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    api<Board>("/api/board")
      .then(setBoard)
      .catch((e) => setError(e.message));
  }, []);

  function onPillClick(userId: number, cp: Checkpoint) {
    const entry = cp.progress.find((p) => p.userId === userId);
    if (entry?.status === "DONE") return;
    setEditing({ userId, checkpointId: cp.id });
  }

  async function saveDeadline(value: string | null) {
    if (!editing) return;
    await api("/api/progress", "PATCH", {
      userId: editing.userId,
      checkpointId: editing.checkpointId,
      deadline: value,
    });
    setEditing(null);
    await load();
  }

  if (error) return <p>{error}</p>;
  if (!board) return <p>Loading...</p>;

  // Team progress: sirf DONE ginti mein, OVERDUE sirf total mein
  const { done, total } = countPills(board.stages);
  const pct = percent(done, total);

  return (
    <div>
      {/* 1. Progress card */}
      <div className="card">
        <strong>
          Team progress {pct}% ({done} of {total})
        </strong>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: pct + "%" }} />
        </div>
      </div>

      {/* 2. Teen forms ek row mein */}
      <div className="forms-row">
        <AddUserForm onChanged={load} />
        <AddStageForm onChanged={load} />
        <AddCheckpointForm stages={board.stages} onChanged={load} />
      </div>

      {/* 3. Do columns: left stages, right live board */}
      <div className="grid2">
        <div>
          {board.stages.map((s, i) => (
            <StageAccordion
              key={s.id}
              stage={s}
              users={board.users}
              defaultOpen={i === 0}
              onPillClick={onPillClick}
              editing={editing}
              onSaveDeadline={saveDeadline}
              onCancelEdit={() => setEditing(null)}
            />
          ))}
        </div>

        <aside>
          <LiveBoard
            users={board.users}
            stages={board.stages}
            selectedUserId={selectedUserId}
            onSelect={setSelectedUserId}
            onChanged={load}
          />
        </aside>
      </div>
    </div>
  );
}
