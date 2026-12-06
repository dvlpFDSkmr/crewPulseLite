import type { Progress } from "@/types";

// Ek user + ek checkpoint ki entry
export function getEntry(progress: Progress[], userId: number, checkpointId: number) {
  return progress.find((p) => p.userId === userId && p.checkpointId === checkpointId);
}

// Is user ki focus entry (nahi hai to undefined)
export function getFocus(progress: Progress[], userId: number) {
  return progress.find((p) => p.userId === userId && p.isFocus);
}

// Kisi bhi list ke liye: kitni DONE, kitni total, percent.
// Poori team: summary(progress). Ek user: summary(progress.filter(...)).
export function summary(list: Progress[]) {
  const done = list.filter((p) => p.status === "DONE").length;
  const total = list.length;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}