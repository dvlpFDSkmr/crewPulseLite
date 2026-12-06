import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

// Naya checkpoint + har user ke liye ek progress row
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { title, stageId } = req.body;
  const order = (await prisma.checkpoint.count({ where: { stageId } })) + 1;
  const users = await prisma.user.findMany({ select: { id: true } });

  const checkpoint = await prisma.checkpoint.create({
    data: {
      title,
      stageId,
      order,
      progress: { create: users.map((u) => ({ userId: u.id })) },
    },
  });

  res.status(201).json(checkpoint);
}