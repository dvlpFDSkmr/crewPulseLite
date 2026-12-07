// One pure function: percent(list)

import type { Progress } from "@/types";

// DONE entries ka percent. Poori team: percent(progress). Ek user: percent(progress.filter(...))
export function percent(list: Progress[]) {
  if (list.length === 0) return 0; // 0 se divide nahi hota
  const done = list.filter((p) => p.status === "DONE").length;
  return Math.round((done / list.length) * 100);
}