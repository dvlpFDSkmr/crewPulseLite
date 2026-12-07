import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
// POST: create user + their progress rows
// Naya user + har checkpoint ke liye ek progress row
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  // Read name and email from body
  const { name, email } = req.body;
  // fetching only ids of checkpoints, avoiding loading titles
  const checkpoints = await prisma.checkpoint.findMany({ select: { id: true } });

  // a nested Db is created in one transaction
  // Prisma creates user, with his/her progress(bydef PENDING) for all checkpoint at once
  // Status and focus is also bydef PENDING/FALSE
  const user = await prisma.user.create({
    // userId is filled by prisma
    data: {
      name,
      email,
      // Each progress row is checkpointId only
      progress: { create: checkpoints.map((c) => ({ checkpointId: c.id })) },
    },
  });

  // respond by creating user
  res.status(201).json(user);
}

/*
SQL SENT : 

SELECT "id" FROM "Checkpoint";
BEGIN;
INSERT INTO "User" ("name","email") VALUES ('DevK','DevK@crewpulse.test') RETURNING *;
INSERT INTO "UserProgress" ("userId","checkpointId","updatedAt")
 VALUES (2,1,now()), (2,2,now()), (2,3,now()), (2,4,now());
COMMIT;
*/

/*
Req and Response :

POST /api/users Content-Type: application/json
{ "name": "Devk", "email": "Devk@crewpulse.test" }
201 Created
{ "id": 2, "name": "Devk", "email": "Devk@crewpulse.test", "createdAt": "..." }
*/