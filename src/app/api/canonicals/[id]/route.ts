import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/server/db/drizzle";
import { Canonical } from "@/lib/server/db/schema";
import * as api from "@/lib/server/api";
import { withErrorHandler } from "@/lib/server/middleware";

// Zod schema for updating an existing canonical.
const updateCanonicalSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

// Helper to extract the numeric ID from the request URL path.
const getIdFromRequest = (req: NextRequest): number | null => {
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const idSegment = segments[segments.length - 1];
  const id = Number(idSegment);
  if (Number.isNaN(id)) return null;
  return id;
};

export const GET = withErrorHandler(async (req: NextRequest) => {
  const id = getIdFromRequest(req);
  if (id === null) return api.json(api.ErrorResponse("Invalid canonical id", 400), 400);

  const canonical = await db.query.Canonical.findFirst({
    where: eq(Canonical.id, id),
  });

  if (!canonical) {
    return api.json(api.ErrorResponse("Canonical not found", 404), 404);
  }

  return api.json(api.SuccessResponse(canonical));
});

export const PUT = withErrorHandler(async (req: NextRequest) => {
  const id = getIdFromRequest(req);
  if (id === null) return api.json(api.ErrorResponse("Invalid canonical id", 400), 400);

  const json = await req.json();
  const body = updateCanonicalSchema.parse(json);

  // Normalize the name to lowercase to enforce case-insensitive uniqueness.
  const normalizedName = body.name.trim().toLowerCase();

  try {
    const [updated] = await db.update(Canonical).set({ name: normalizedName }).where(eq(Canonical.id, id)).returning();

    if (!updated) {
      return api.json(api.ErrorResponse("Canonical not found", 404), 404);
    }

    return api.json(api.SuccessResponse(updated, null, "Canonical updated successfully"));
  } catch (err: any) {
    // Handle unique constraint violation gracefully.
    if (err?.code === "23505") {
      return api.json(api.ErrorResponse("Canonical name already exists", 409), 409);
    }

    throw err;
  }
});

export const DELETE = withErrorHandler(async (req: NextRequest) => {
  const id = getIdFromRequest(req);
  if (id === null) return api.json(api.ErrorResponse("Invalid canonical id", 400), 400);

  const [deleted] = await db.delete(Canonical).where(eq(Canonical.id, id)).returning();

  if (!deleted) {
    return api.json(api.ErrorResponse("Canonical not found", 404), 404);
  }

  return api.json(api.SuccessResponse(deleted, null, "Canonical deleted successfully"));
});
