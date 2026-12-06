import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { Board, Checkpoint } from "@/types";
import AddUserForm from "@/components/AddUserForm";
import AddStageForm from "@/components/AddStageForm";
import AddCheckpointForm from "@/components/AddCheckPointForm";
import StageAccordion from "@/components/StageAccordion";

export default function Home() {
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState("");
  // Kaunsi pill ka deadline edit ho raha hai (null = koi nahi)
  const [editing, setEditing] = useState<{ userId: number; checkpointId: number } | null>(null);

  async function load() {
    try {
      setBoard(await api("/api/board"));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    api("/api/board")
      .then(setBoard)
      .catch((e) => setError(e.message));
  }, []);

  // Pill click: DONE pill par kuch nahi, baaki par editor kholo
  function onPillClick(userId: number, cp: Checkpoint) {
    const entry = cp.progress.find((p) => p.userId === userId);
    if (entry?.status === "DONE") return;
    setEditing({ userId, checkpointId: cp.id });
  }

  // Save/Clear: server ko bhejo, editor band karo, board dobara load karo.
  // Agar api fail ho to yahin throw hota hai, aur editor error dikhata hai (editor khula rehta hai)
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

  return (
    <div>
      <AddUserForm onChanged={load} />
      <AddStageForm onChanged={load} />
      <AddCheckpointForm stages={board.stages} onChanged={load} />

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
  );
}