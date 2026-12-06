import type { Stage } from "@/types";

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

export function percent(done: number, total: number) {
  return total ? Math.round((done / total) * 100) : 0;
}