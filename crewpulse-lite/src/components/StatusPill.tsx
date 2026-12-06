import type { Status } from "@/types";

type Props = {
  name: string;
  status: Status;
  isFocus: boolean;
  onClick: () => void;
};

export default function StatusPill({ name, status, isFocus, onClick }: Props) {
  return (
    <button
      className={"pill pill-" + status.toLowerCase() + (isFocus ? " pill-focus" : "")}
      onClick={onClick}
    >
      {status === "DONE" ? "✓ " : ""}
      {name}
    </button>
  );
}