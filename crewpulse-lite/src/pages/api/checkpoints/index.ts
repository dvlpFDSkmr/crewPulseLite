// POST: create checkpoint + progress rows for all users.
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  // store stage title & id, counts CKPs under that stage, and stores all users
  const title = req.body.title;
  const stageId = req.body.stageId;
  const count = await prisma.checkpoint.count({ where: { stageId: stageId } });
  const users = await prisma.user.findMany();

  // har user ke liye ek progress row
  const rows = [];
  // Load all users(above...), then a plain for loop builds one { userId } row per user at the end its like row = [1,2,3,4....userIds]
  for (const user of users) {
    rows.push({ userId: user.id });
  }

  // One create writes the checkpoint and the whole column of progress rows in one transaction
  const checkpoint = await prisma.checkpoint.create({
    data: {
      title: title,
      stageId: stageId,
      // same like stage prev + 1
      order: count + 1,
      progress: { create: rows },
    },
  });

  // 201 :: request succes + new resource created
  res.status(201).json(checkpoint);
}


/*
SQL : 

SELECT COUNT(*) FROM "Checkpoint" WHERE "stageId" = 2;
SELECT * FROM "User";
BEGIN;
INSERT INTO "Checkpoint" ("title","stageId","order") VALUES ('useState', 2, 1) RETURNING *;
INSERT INTO "UserProgress" ("userId","checkpointId","updatedAt") VALUES (1,5,now()), (2,5,now());
COMMIT;

*/