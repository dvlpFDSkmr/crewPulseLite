import { useState } from "react";

type Props = {
  label: string;
  initial: string | null;
  onSave: (value: string | null) => void | Promise<void>;
  onCancel: () => void;
};

export default function DeadlineEditor({ label, initial, onSave, onCancel }: Props) {
  // Date UTC midnight par saved hai, isliye pehle 10 characters (YYYY-MM-DD) hi lo
  const [value, setValue] = useState(initial ? initial.slice(0, 10) : "");
  const [error, setError] = useState("");

  // Save: chuni hui date bhejo. Clear: null bhejo
  async function save() {
    try {
      await onSave(value);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function clear() {
    try {
      await onSave(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="editor">
      <strong>{label}</strong>
      <input type="date" value={value} onChange={(e) => setValue(e.target.value)} />
      <button className="btn btn-primary" disabled={!value} onClick={save}>
        Save
      </button>
      <button className="btn" onClick={clear}>
        Clear
      </button>
      <button className="btn" onClick={onCancel}>
        Cancel
      </button>
      {error && <span className="error">{error}</span>}
    </div>
  );
}