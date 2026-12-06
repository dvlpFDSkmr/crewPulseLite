import { useState } from "react";
import { api } from "@/lib/client";

export default function AddStageForm({ onChanged }: { onChanged: () => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/stages", "POST", { name });
      setName("");
      setError("");
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="line" onSubmit={submit}>
      <b>Stage</b>
      <input placeholder="name" value={name} onChange={(e) => setName(e.target.value)} required />{" "}
      <button>Add</button>
      {error && <span className="error">{error}</span>}
    </form>
  );
}