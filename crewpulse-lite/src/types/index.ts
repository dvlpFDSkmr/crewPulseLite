// Shapes of the /api/board reply

export type Status = "PENDING" | "DONE" | "OVERDUE";

export type Progress = {
  userId: number;
  status: Status; // effective status (what the screen shows)
  rawStatus: "PENDING" | "DONE"; // what is saved in the database
  deadline: string | null; // dates become strings in JSON
  isFocus: boolean;
};

export type Checkpoint = {
  id: number;
  title: string;
  order: number;
  progress: Progress[];
};

export type Stage = {
  id: number;
  name: string;
  order: number;
  checkpoints: Checkpoint[];
};

export type Focus = {
  checkpointId: number;
  title: string;
  stageName: string;
  deadline: string | null;
};

export type BoardUser = {
  id: number;
  name: string;
  focus: Focus | null;
};

export type Board = {
  users: BoardUser[];
  stages: Stage[];
};

export type FocusReply = {
  groups: {
    stageId: number;
    stageName: string;
    checkpoints: { checkpointId: number; title: string }[];
  }[];
};