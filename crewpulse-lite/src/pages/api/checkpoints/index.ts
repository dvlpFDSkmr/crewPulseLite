// POST: create checkpoint + progress rows for all users.
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const title = req.body.title;
  const stageId = req.body.stageId;

  // is stage mein abhi kitne checkpoints hain
  const count = await prisma.checkpoint.count({ where: { stageId: stageId } });
  // saare users
  const users = await prisma.user.findMany();

  // har user ke liye ek progress row
  const rows = [];
  for (const user of users) {
    rows.push({ userId: user.id });
  }

  const checkpoint = await prisma.checkpoint.create({
    data: {
      title: title,
      stageId: stageId,
      order: count + 1,
      progress: { create: rows },
    },
  });

  res.status(201).json(checkpoint);
}
