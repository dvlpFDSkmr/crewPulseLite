import { useState } from "react";
import { api } from "@/lib/client";

// onChanged handles changes
export default function AddUserForm({ onChanged }: { onChanged: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/users", "POST", { name, email });
      setName("");
      setEmail("");
      setError("");
      // onChanged() makes Home reload the board, so the new user appears everywhere.
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="line" onSubmit={submit}>
      <b>User</b>
      <input placeholder="name" value={name} onChange={(e) => setName(e.target.value)} required />{" "}
      <input type="email" placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} required />{" "}
      <button>Add</button>
      {error && <span className="error">{error}</span>}
    </form>
  );
}