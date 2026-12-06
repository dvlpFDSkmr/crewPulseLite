export type User = { id: number; name: string; email: string };
export type Stage = { id: number; name: string; order: number };
export type Checkpoint = { id: number; title: string; order: number; stageId: number };

export type Status = "PENDING" | "DONE";

export type Progress = {
  userId: number;
  checkpointId: number;
  status: Status;
  isFocus: boolean;
};

export type Board = {
  users: User[];
  stages: Stage[];
  checkpoints: Checkpoint[];
  progress: Progress[];
};
