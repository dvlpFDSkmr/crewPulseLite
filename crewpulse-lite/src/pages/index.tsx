import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { summary } from "@/lib/progress";
import type { Board } from "@/types";
import AddUserForm from "@/components/AddUserForm";
import AddStageForm from "@/components/AddStageForm";
import AddCheckpointForm from "@/components/AddCheckpointForm";
import StageAccordion from "@/components/StageAccordion";
import LiveBoard from "@/components/LiveBoard";

export default function Home() {
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState("");

  // Board dobara load karne ke liye. Har change ke baad yahi chalta hai.
  async function load() {
    try {
      setBoard(await api<Board>("/api/board"));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  // Page khulte hi ek baar load
  useEffect(() => {
    api<Board>("/api/board")
      .then(setBoard)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p>{error}</p>;
  if (!board) return <p>Loading...</p>;

  const { users, stages, checkpoints, progress } = board;
  const { done, total, pct } = summary(progress);

  return (
    <div>
      <div className="card">
        <strong>
          Team progress {pct}% ({done} of {total})
        </strong>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: pct + "%" }} />
        </div>
      </div>

      <div className="forms-row">
        <AddUserForm onChanged={load} />
        <AddStageForm onChanged={load} />
        <AddCheckpointForm stages={stages} onChanged={load} />
      </div>

      <div className="grid2">
        <div>
          {stages.map((s, i) => (
            <StageAccordion
              key={s.id}
              stage={s}
              checkpoints={checkpoints.filter((c) => c.stageId === s.id)}
              users={users}
              progress={progress}
              defaultOpen={i === 0}
              onChanged={load}
            />
          ))}
        </div>

        <aside>
          <LiveBoard users={users} stages={stages} checkpoints={checkpoints} progress={progress} onChanged={load} />
        </aside>
      </div>
    </div>
  );
}

