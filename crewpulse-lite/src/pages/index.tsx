import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { percent } from "@/lib/progress";
import type { Board } from "@/types";
import AddUserForm from "@/components/AddUserForm";
import AddStageForm from "@/components/AddStageForm";
import AddCheckpointForm from "@/components/AddCheckpointForm";
import StageAccordion from "@/components/StageAccordion";
import LiveBoard from "@/components/LiveBoard";

export default function Home() {
  const [board, setBoard] = useState<Board | null>(null);

  async function load() {
    setBoard(await api<Board>("/api/board"));
  }

  useEffect(() => {
    api<Board>("/api/board").then(setBoard);
  }, []);

  if (!board) return <p>Loading...</p>;

  const { users, stages, checkpoints, progress } = board;
  const pct = percent(progress);

  return (
    <div>
      <div className="box">
        <h2>Team progress: {pct}%</h2>
        <progress value={pct} max={100} style={{ width: "100%" }} />
      </div>

      <div className="box">
        <h2>Add in main sheet</h2>
        <AddUserForm onChanged={load} />
        <AddStageForm onChanged={load} />
        <AddCheckpointForm stages={stages} onChanged={load} />
      </div>

      <div className="columns">
        {/* left: stages */}
        <div className="left">
          <h2>Stages</h2>
          {stages.map((s) => (
            <StageAccordion
              key={s.id}
              stage={s}
              checkpoints={checkpoints.filter((c) => c.stageId === s.id)}
              users={users}
              progress={progress}
            />
          ))}
        </div>

        {/* right: users */}
        <div className="right">
          <h2>Team</h2>
          <LiveBoard users={users} stages={stages} checkpoints={checkpoints} progress={progress} onChanged={load} />
        </div>
      </div>
    </div>
  );
}
