import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

// Naya stage, order = abhi ke stages + 1
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const order = (await prisma.stage.count()) + 1;
  const stage = await prisma.stage.create({ data: { name: req.body.name, order } });

  res.status(201).json(stage);
}