import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/server/db/drizzle";
import { Canonical } from "@/lib/server/db/schema";
import * as api from "@/lib/server/api";
import { withErrorHandler } from "@/lib/server/middleware";

// Zod schema for creating a new canonical.
const createCanonicalSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

export const GET = withErrorHandler(async (_req: NextRequest) => {
  // Fetch all canonicals; in future we can add pagination and search.
  const canonicals = await db.query.Canonical.findMany();

  return api.json(api.SuccessResponse(canonicals));
});

export const POST = withErrorHandler(async (req: NextRequest) => {
  const json = await req.json();
  const body = createCanonicalSchema.parse(json);

  // Normalize the name to lowercase to enforce case-insensitive uniqueness.
  const normalizedName = body.name.trim().toLowerCase();

  try {
    const [canonical] = await db.insert(Canonical).values({ name: normalizedName }).returning();

    return api.json(api.SuccessResponse(canonical, null, "Canonical created successfully"), 201);
  } catch (err: any) {
    // Handle unique constraint violation gracefully.
    if (err?.code === "23505") {
      return api.json(api.ErrorResponse("Canonical name already exists", 409), 409);
    }

    throw err;
  }
});
