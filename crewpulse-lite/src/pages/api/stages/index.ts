import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // GET: saare stages, checkpoints ke saath, dono order mein
  if (req.method === "GET") {
    const stages = await prisma.stage.findMany({
      orderBy: { order: "asc" },
      include: { checkpoints: { orderBy: { order: "asc" } } },
    });
    return res.json(stages);
  }

  // POST: naya stage, order = abhi ke stages + 1
  if (req.method === "POST") {
    const order = (await prisma.stage.count()) + 1;
    const stage = await prisma.stage.create({
      data: { name: req.body.name, order },
      include: { checkpoints: true }, // naye stage ke liye khaali list [] aayegi
    });
    return res.status(201).json(stage);
  }

  return res.status(405).end();
}
