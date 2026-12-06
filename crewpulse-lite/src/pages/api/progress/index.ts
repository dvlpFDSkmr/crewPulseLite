import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "PATCH") return res.status(405).end();

  const { userId, checkpointId, focus } = req.body;
  const where = { userId_checkpointId: { userId, checkpointId } };

  // Focus: purana band, naya on
  if (focus) {
    await prisma.userProgress.updateMany({ where: { userId }, data: { isFocus: false } });
    return res.json(await prisma.userProgress.update({ where, data: { isFocus: true } }));
  }

  // Warna Done: DONE karo, finish time likho, focus hatao
  res.json(
    await prisma.userProgress.update({
      where,
      data: { status: "DONE", completedAt: new Date(), isFocus: false },
    }),
  );
}