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
  // initially board starts as null nothing loaded yet
  const [board, setBoard] = useState<Board | null>(null);

  async function load() {
    // fetches and replace the state... onChanged
    setBoard(await api("/api/board"));
  }

  useEffect(() => {
    // [] : runs on 1st render, calls api directly instead of load(), inital render
    api("/api/board").then(setBoard);
  }, []);

  if (!board) return <p>Loading...</p>;

  // destr values from board object, and %age from progress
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
              // progress is from UserProgress table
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
