import { useState } from "react";
import { api } from "@/lib/client";
import { useSubmit } from "@/lib/useSubmit";

export default function AddStageForm({ onChanged }: { onChanged: () => void }) {
  const [name, setName] = useState("");
  const { busy, error, run } = useSubmit(onChanged);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    run(async () => {
      await api("/api/stages", "POST", { name });
      setName("");
    });
  }

  return (
    <form className="card" onSubmit={submit}>
      <strong className="muted">ADD STAGE</strong>
      <label className="field">
        Name <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <button className="btn btn-primary" disabled={busy}>
        Add stage
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}