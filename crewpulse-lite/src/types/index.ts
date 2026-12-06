export type User = { id: number; name: string; email: string };
export type Stage = { id: number; name: string; order: number };
export type Checkpoint = { id: number; title: string; order: number; stageId: number };

export type Progress = {
  userId: number;
  checkpointId: number;
  status: "PENDING" | "DONE";
  deadline: string | null; // JSON mein date string ban jaati hai
  isFocus: boolean;
};

// Screen par jo status dikhta hai (OVERDUE yahin nikalta hai)
export type Status = "PENDING" | "DONE" | "OVERDUE";

export type Board = {
  users: User[];
  stages: Stage[];
  checkpoints: Checkpoint[];
  progress: Progress[];
};