import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "POST") {
      const { title, stageId } = req.body;
      const id = Number(stageId);

      // order = total checkpoints till now + 1
      const order = (await prisma.checkpoint.count({ where: { stageId: id } })) + 1;

      // har user ke liye ek progress row
      const users = await prisma.user.findMany({ select: { id: true } });

      // add checkpoint in stage, and userprogress also
      const checkpoint = await prisma.checkpoint.create({
        data: {
          title,
          stageId: id,
          order,
          progress: { create: users.map((u) => ({ userId: u.id })) },
        },
      });
      return res.status(201).json(checkpoint);
    }
    return res.status(405).end();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Could not save" });
  }
}
