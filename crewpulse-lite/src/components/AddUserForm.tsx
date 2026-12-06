import { useState } from "react";
import { api } from "@/lib/client";
import { useSubmit } from "@/lib/useSubmit";

export default function AddUserForm({ onChanged }: { onChanged: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const { busy, error, run } = useSubmit(onChanged);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    run(async () => {
      await api("/api/users", "POST", { name, email });
      setName("");
      setEmail("");
    });
  }

  return (
    <form className="card" onSubmit={submit}>
      <strong className="muted">ADD USER</strong>
      <label className="field">
        Name <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="field">
        Email{" "}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <button className="btn btn-primary" disabled={busy}>
        Add user
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}