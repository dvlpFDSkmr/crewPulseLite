import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "GET") {
      const stages = await prisma.stage.findMany({
        orderBy: { order: "asc" },
        include: { checkpoints: { orderBy: { order: "asc" } } },
      });
      return res.json(stages);
    }
    if (req.method === "POST") {
      const { name } = req.body;
      const order = (await prisma.stage.count()) + 1;
      const stage = await prisma.stage.create({
        data: { name, order },
        include: { checkpoints: true },
      });
      return res.status(201).json(stage);
    }
    return res.status(405).end();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Could not save" });
  }
}
