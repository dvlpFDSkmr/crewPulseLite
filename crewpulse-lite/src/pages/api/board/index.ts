// GET: all four lists

import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

// Sab kuch flat lists mein. Jodne ka kaam frontend karta hai.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).end();

  const users = await prisma.user.findMany({ orderBy: { id: "asc" } });
  const stages = await prisma.stage.findMany({ orderBy: { order: "asc" } });
  const checkpoints = await prisma.checkpoint.findMany({ orderBy: { order: "asc" } });
  const progress = await prisma.userProgress.findMany();

  res.json({ users, stages, checkpoints, progress });
}
