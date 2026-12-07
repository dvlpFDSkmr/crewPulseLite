// GET: all four lists

import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

// Sab kuch flat lists mein. Jodne ka kaam frontend karta hai.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).end();

  // 4 independednt reads returning a flat list, no joins on server, browser joins them by id. Responses are sent in one object, so that user can swap all at once.
  const users = await prisma.user.findMany({ orderBy: { id: "asc" } });
  const stages = await prisma.stage.findMany({ orderBy: { order: "asc" } });
  const checkpoints = await prisma.checkpoint.findMany({ orderBy: { order: "asc" } });
  const progress = await prisma.userProgress.findMany();

  // HTTP 200 OK means the request succeeded and the server returned the expected response
  res.json({ users, stages, checkpoints, progress });
}

/*
METHOD FOLLOWED BY ALL ROUTES
1. Method Guard
2. Next js parses JSON for you
3. Return right after response
4. Success code
*/

/*
  SELECT * FROM "User" ORDER BY "id" ASC;
  SELECT * FROM "Stage" ORDER BY "order" ASC;
  SELECT * FROM "Checkpoint" ORDER BY "order" ASC;
  SELECT * FROM "UserProgress";
*/

/*
# EXAMPLE RESPONSE AFTER SEED

HTTP/1.1 200 OK
{
 "users": [ { "id":1, "name":"Dev", "email":"dev@crewpulse.test", "createdAt":"2026-12-05T..." } ],
 "stages": [ { "id":1, "name":"JavaScript Foundations", "order":1, "createdAt":"..." } ],
 "checkpoints": [ { "id":1, "title":"Variables & Data Types", "description":null, "order":1,
 "stageId":1, "createdAt":"..." }, ... 4 items ],
 "progress": [ { "id":1, "userId":1, "checkpointId":1, "status":"DONE", "isFocus":false, ... },
 { "id":3, "userId":1, "checkpointId":3, "status":"PENDING", "isFocus":true, ... } ]
}
*/
