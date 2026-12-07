// Pure function: percent(list), no state etc.

import type { Progress } from "@/types";

// list : Total CKPs left of all combined users, done is what's DONE
export function percent(list: Progress[]) {
  if (list.length === 0) return 0; // 0 se divide nahi hota
  const done = list.filter((p) => p.status === "DONE").length;
  return Math.round((done / list.length) * 100);
}