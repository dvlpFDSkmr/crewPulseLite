// This API route is main for handling focus and status done handling

import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // PATCH : no post as row already exist and part of it changes.
  if (req.method !== "PATCH") return res.status(405).end();

  const { userId, checkpointId, focus } = req.body;
  // It is Prisma's generated selector for the composite unique key @@unique([userId, checkpointId]). It finds exactly one row.
  const where = { userId_checkpointId: { userId, checkpointId } };

  // if focus is true, update is focus, Working.....
  if (focus) {
    return res.json(await prisma.userProgress.update({ where, data: { isFocus: true } }));
  }

  // else task done....
  res.json(
    await prisma.userProgress.update({
      where,
      data: { status: "DONE", isFocus: false },
    }),
  );
}

/*
SQL sent (logical) :

-- focus: true
UPDATE "UserProgress" SET "isFocus" = true, "updatedAt" = now() WHERE "userId" = 2 AND "checkpointId" = 1;

-- no focus flag (Mark Done)
UPDATE "UserProgress" SET "status" = 'DONE', "isFocus" = false, "updatedAt" = now()
 WHERE "userId" = 2 AND "checkpointId" = 1;
*/

// 1 focus/user is enforced by LiveBoard component