import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "PATCH") return res.status(405).end();

  try {
    const { userId, checkpointId, deadline, status, focus } = req.body;
    const uid = Number(userId);
    const where = { userId_checkpointId: { userId: uid, checkpointId: Number(checkpointId) } };

    // Focus: purana band, naya on (dono ek saath, ya koi nahi)
    if (focus) {
      const [, row] = await prisma.$transaction([
        prisma.userProgress.updateMany({ where: { userId: uid }, data: { isFocus: false } }),
        prisma.userProgress.update({ where, data: { isFocus: true } }),
      ]);
      return res.json(row);
    }

    // Deadline / status
    let data = {};
    if (deadline !== undefined) data = { deadline: deadline && new Date(deadline) }; // null = clear
    if (status === "DONE") data = { status, completedAt: new Date(), isFocus: false };
    if (status === "PENDING") data = { status, completedAt: null };

    const row = await prisma.userProgress.update({ where, data });
    return res.json(row);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Could not save" });
  }
}
