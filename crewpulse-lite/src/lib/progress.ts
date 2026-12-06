import type { Progress } from "@/types";

// Ek user + ek checkpoint ki entry
export function getEntry(progress: Progress[], userId: number, checkpointId: number) {
  return progress.find((p) => p.userId === userId && p.checkpointId === checkpointId);
}

// Is user ki focus entry (nahi hai to undefined)
export function getFocus(progress: Progress[], userId: number) {
  return progress.find((p) => p.userId === userId && p.isFocus);
}

// DONE entries ka percent. Poori team: percent(progress). Ek user: percent(progress.filter(...))
export function percent(list: Progress[]) {
  if (list.length === 0) return 0; // 0 se divide nahi hota
  const done = list.filter((p) => p.status === "DONE").length;
  return Math.round((done / list.length) * 100);
}