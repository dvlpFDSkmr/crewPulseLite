import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { effectiveStatus } from "@/lib/dates";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).end();

  // 1. Users, aur stages -> checkpoints -> progress
  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: { id: true, name: true },
  });

  const stageRows = await prisma.stage.findMany({
    orderBy: { order: "asc" },
    include: {
      checkpoints: {
        orderBy: { order: "asc" },
        include: { progress: true }, // relation ka naam alag ho to badlo
      },
    },
  });

  // userId -> us user ka focus checkpoint
  const focusByUser: Record<number, unknown> = {};

  // 2. Har progress row ka status effective banao (OVERDUE yahin nikalta hai)
  const stages = stageRows.map((stage) => ({
    ...stage,
    checkpoints: stage.checkpoints.map((cp) => ({
      ...cp,
      progress: cp.progress.map((p) => {
        // 3. Focus wali row mile to us user ka focus yaad rakho
        if (p.isFocus) {
          focusByUser[p.userId] = {
            checkpointId: cp.id,
            title: cp.title,
            stageName: stage.name,
            deadline: p.deadline,
          };
        }

        return {
          userId: p.userId,
          status: effectiveStatus(p.status, p.deadline), // screen par yeh dikhta hai
          rawStatus: p.status, // database mein jo saved hai
          deadline: p.deadline,
          isFocus: p.isFocus,
        };
      }),
    })),
  }));

  // 4. Reply. Focus nahi hai to null.
  const result = users.map((u) => ({
    id: u.id,
    name: u.name,
    focus: focusByUser[u.id] ?? null,
  }));

  return res.json({ users: result, stages });
}
