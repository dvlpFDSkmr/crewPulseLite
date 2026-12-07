import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
// POST: create user + their progress rows
// Naya user + har checkpoint ke liye ek progress row
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { name, email } = req.body;
  const checkpoints = await prisma.checkpoint.findMany({ select: { id: true } });

  const user = await prisma.user.create({
    data: {
      name,
      email,
      progress: { create: checkpoints.map((c) => ({ checkpointId: c.id })) },
    },
  });

  res.status(201).json(user);
}
