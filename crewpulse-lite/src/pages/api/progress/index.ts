// PATCH: set focus or mark DONE
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "PATCH") return res.status(405).end();

  const { userId, checkpointId, focus } = req.body;
  const where = { userId_checkpointId: { userId, checkpointId } };

  // Task shuru karo
  if (focus) {
    return res.json(await prisma.userProgress.update({ where, data: { isFocus: true } }));
  }

  // Warna Done
  res.json(
    await prisma.userProgress.update({
      where,
      data: { status: "DONE", isFocus: false },
    }),
  );
}