import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

// Teen alag kaam, teen alag if. Har ek apna kaam karke seedha return karta hai.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "PATCH") return res.status(405).end();

  const { userId, checkpointId, focus, done, deadline } = req.body;
  const where = { userId_checkpointId: { userId, checkpointId } };

  // 1. Focus: purana band, naya on
  if (focus) {
    await prisma.userProgress.updateMany({ where: { userId }, data: { isFocus: false } });
    return res.json(await prisma.userProgress.update({ where, data: { isFocus: true } }));
  }

  // 2. Done: DONE karo, finish time likho, focus hatao
  if (done) {
    return res.json(
      await prisma.userProgress.update({
        where,
        data: { status: "DONE", completedAt: new Date(), isFocus: false },
      }),
    );
  }

  // 3. Deadline: date do ya null (null = deadline hata do)
  res.json(
    await prisma.userProgress.update({
      where,
      data: { deadline: deadline ? new Date(deadline) : null },
    }),
  );
}