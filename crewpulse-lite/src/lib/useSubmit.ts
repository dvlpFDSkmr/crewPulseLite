import { useState } from "react";

// Busy + error ka code ek hi jagah. Forms aur buttons sab yahi use karte hain.
export function useSubmit(onChanged: () => void | Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await onChanged(); // board dobara load
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  return { busy, error, run };
}