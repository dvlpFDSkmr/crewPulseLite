import type { Status } from "@/types";

type Props = { name: string; status: Status; isFocus: boolean };

export default function StatusPill({ name, status, isFocus }: Props) {
  return (
    <span className={"pill pill-" + status.toLowerCase() + (isFocus ? " pill-focus" : "")}>
      {status === "DONE" ? "✓ " : ""}
      {name}
    </span>
  );
}