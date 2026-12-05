import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "GET") {
      const users = await prisma.user.findMany({
        where: { role: "EMPLOYEE" },
        orderBy: { id: "asc" },
        select: { id: true, name: true, email: true },
      });
      return res.json(users);
    }
    if (req.method === "POST") {
      const { name, email } = req.body;
      const checkpoints = await prisma.checkpoint.findMany({ select: { id: true } });
      const user = await prisma.user.create({
        data: {
          name,
          email,
          progress: { create: checkpoints.map((c) => ({ checkpointId: c.id })) },
        },
      });
      return res.status(201).json(user);
    }
    return res.status(405).end();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Could not save" });
  }
}
