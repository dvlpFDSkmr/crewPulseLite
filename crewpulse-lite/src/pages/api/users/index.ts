import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { allowMethods, handleError, requireAdmin, sendError } from "@/lib/api";

const select = { id: true, name: true, email: true, role: true };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!allowMethods(req, res, ["GET", "POST"])) return;

  try {
    // get user list
    if (req.method === "GET") {
      const users = await prisma.user.findMany({ orderBy: { id: "asc" }, select });
      return res.status(200).json(users);
    }

    // ---------- POST: create user (admin only) ----------
    // check if admin or not, via role
    const admin = await requireAdmin(req, res);
    if (!admin) return;

    const body = req.body ?? {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const role = body.role === undefined ? "EMPLOYEE" : body.role;

    if (!name) return sendError(res, 400, "name is required");
    if (!email.includes("@")) return sendError(res, 400, "email is required and must contain @");
    if (role !== "ADMIN" && role !== "EMPLOYEE") {
      return sendError(res, 400, "role must be ADMIN or EMPLOYEE");
    }

    // Employees also get one PENDING progress row per checkpoint
    let progress = {};
    if (role === "EMPLOYEE") {
      const checkpoints = await prisma.checkpoint.findMany({ select: { id: true } });
      // checkpoint is pending initially, for all checkpoints, all checkpoints become PENDING at once in initial, checkpoint array
      progress = {
        progress: {
          create: checkpoints.map((c) => ({ checkpointId: c.id, status: "PENDING" as const })),
        },
      };
    }

    const user = await prisma.user.create({
      data: { name, email, role, ...progress },
      select,
    });

    // succed request
    return res.status(201).json(user);
  } catch (e) {
    handleError(res, e);
  }
}
