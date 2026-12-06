import type { Stage, Status } from "@/types";

// Saari progress entries gino, aur kitni DONE hain
export function countPills(stages: Stage[]) {
  let done = 0;
  let total = 0;

  for (const stage of stages) {
    for (const cp of stage.checkpoints) {
      for (const p of cp.progress) {
        total++;
        if (p.status === "DONE") done++;
      }
    }
  }

  return { done, total };
}

// Percent, total 0 ho to 0 (0 se divide nahi hota)
export function percent(done: number, total: number) {
  return total ? Math.round((done / total) * 100) : 0;
}

// Is user ki DONE entries / is user ki saari entries, rounded percent
export function percentFor(stages: Stage[], userId: number) {
  let done = 0;
  let total = 0;

  for (const stage of stages) {
    for (const cp of stage.checkpoints) {
      for (const p of cp.progress) {
        if (p.userId !== userId) continue; // doosre user ki entry chhod do
        total++;
        if (p.status === "DONE") done++;
      }
    }
  }

  return percent(done, total);
}

// Is user ki is checkpoint wali entry ka (effective) status
export function statusOf(stages: Stage[], userId: number, checkpointId: number): Status {
  for (const stage of stages) {
    for (const cp of stage.checkpoints) {
      if (cp.id !== checkpointId) continue;
      const entry = cp.progress.find((p) => p.userId === userId);
      if (entry) return entry.status;
    }
  }
  return "PENDING"; // mila nahi to PENDING maan lo
}