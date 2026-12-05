import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export function sendError(res: NextApiResponse, status: number, message: string) {
  res.status(status).json({ error: message });
}

// Checks that the request method (GET, POST, ...) is in the allowed list.
// If it isn't, replies with 405 and returns false so the caller can stop.
export function allowMethods(req: NextApiRequest, res: NextApiResponse, list: string[]) {
  if (req.method && list.includes(req.method)) return true;

  // res.setHeader("Allow", list) inform the client which HTTP methods (such as GET, POST, or PUT) are supported by the requested resource
  res.setHeader("Allow", list);
  res.status(405).json({ error: "Method not allowed" });
  return false;
}

// Whole number from 1 to 2147483647, else null
export function parseId(value: unknown) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 2147483647 ? n : null;
}

export function handleError(res: NextApiResponse, e: unknown) {
  console.log(e);
  const code = (e as { code?: string }).code;

  if (code === "P2002") return sendError(res, 409, "Already exists");
  if (code === "P2025") return sendError(res, 404, "Not found");
  if (code === "P2003") return sendError(res, 400, "Invalid reference");
  return sendError(res, 500, "Server error");
}

export async function requireAdmin(req: NextApiRequest, res: NextApiResponse) {
  // parse id from header to confirm admin status
  const id = parseId(req.headers["x-viewer-id"]);
  const user = id ? await prisma.user.findUnique({ where: { id } }) : null;

  if (!user) {
    sendError(res, 401, "Choose a viewer");
    return null;
  }
  if (user.role !== "ADMIN") {
    sendError(res, 403, "Admin only");
    return null;
  }
  return user;
}
