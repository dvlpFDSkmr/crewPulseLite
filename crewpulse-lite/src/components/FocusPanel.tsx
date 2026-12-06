import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { FocusReply } from "@/types";

type Props = { userId: number; onChanged: () => void | Promise<void> };

export default function FocusPanel({ userId, onChanged }: Props) {
  const [groups, setGroups] = useState<FocusReply["groups"]>([]);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Is user ke pending tasks load karo
  useEffect(() => {
    // Slow purana reply naye reply ko overwrite na kare
    let cancelled = false;

    api<FocusReply>("/api/focus?userId=" + userId)
      .then((data) => {
        if (!cancelled) setGroups(data.groups);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function save() {
    setBusy(true);
    setError("");
    try {
      await api("/api/progress", "PATCH", {
        userId,
        checkpointId: Number(choice),
        focus: true,
      });
      setChoice("");
      await onChanged(); // board dobara load
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  return (
    <div>
      <select className="field" value={choice} onChange={(e) => setChoice(e.target.value)}>
        <option value="">Choose a task...</option>
        {groups.map((g) => (
          <optgroup key={g.stageId} label={g.stageName}>
            {g.checkpoints.map((c) => (
              <option key={c.checkpointId} value={c.checkpointId}>
                {c.title}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <button className="btn btn-primary" disabled={!choice || busy} onClick={save}>
        Save Focus
      </button>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
