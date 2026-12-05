// OVERDUE is never saved in the database. It is worked out every time we read.
export function effectiveStatus(status: string, deadline: Date | null) {
  if (status === "DONE") return "DONE"; // done is done, even if the deadline passed

  // Today at 00:00 UTC. Deadlines are saved as UTC midnight too,
  // so both sides use the same clock and the comparison is fair.
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // "<" not "<=": a deadline of today is NOT overdue yet.
  // "deadline &&" because no deadline (null) can never be overdue.
  return deadline && deadline < today ? "OVERDUE" : "PENDING";
}
