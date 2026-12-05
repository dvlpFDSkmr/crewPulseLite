import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

type Group = {
  stageId: number;
  stageName: string;
  checkpoints: { checkpointId: number; title: string }[];
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).end();

  try {
    // userId comes from the URL: /api/focus?userId=1
    const userId = Number(req.query.userId);
    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(400).json({ error: "userId must be a whole number" });
    }

    // 1. This user's PENDING rows, ordered by stage then checkpoint
    const rows = await prisma.userProgress.findMany({
      where: { userId, status: "PENDING" },
      include: { checkpoint: { include: { stage: true } } },
      orderBy: [{ checkpoint: { stage: { order: "asc" } } }, { checkpoint: { order: "asc" } }],
    });

    // 2. Group by stage.
    // Rows are already sorted by stage, so rows of the same stage sit next
    // to each other. We only compare with the LAST group, no searching needed.
    const groups: Group[] = [];

    for (const row of rows) {
      const last = groups[groups.length - 1];

      // new stage started -> open a new group
      if (!last || last.stageId !== row.checkpoint.stageId) {
        groups.push({
          stageId: row.checkpoint.stageId,
          stageName: row.checkpoint.stage.name,
          checkpoints: [],
        });
      }

      // add the checkpoint to the newest group
      groups[groups.length - 1].checkpoints.push({
        checkpointId: row.checkpointId,
        title: row.checkpoint.title,
      });
    }

    return res.status(200).json({ groups });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Could not load tasks" });
  }
}
