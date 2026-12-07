import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

// Stage name is unique in the DB. A duplicate name raises P2002 and the client sees 500.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  // order = current number of stages + 1, so the first stage gets 1, the next gets 2.
  const order = (await prisma.stage.count()) + 1;
  const stage = await prisma.stage.create({ data: { name: req.body.name, order } });

  res.status(201).json(stage);
}

/*
SQL :

SELECT COUNT(*) FROM "Stage";
INSERT INTO "Stage" ("name","order") VALUES ('React Basics', 2) RETURNING *
*/