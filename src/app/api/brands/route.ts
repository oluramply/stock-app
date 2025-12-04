import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/server/db/drizzle";
import { Brand } from "@/lib/server/db/schema";
import * as api from "@/lib/server/api";
import { withErrorHandler } from "@/lib/server/middleware";

// Zod schema for creating a new brand.
const createBrandSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

export const GET = withErrorHandler(async (_req: NextRequest) => {
  // Fetch all brands; in future we can add pagination and search.
  const brands = await db.query.Brand.findMany();

  return api.json(api.SuccessResponse(brands));
});

export const POST = withErrorHandler(async (req: NextRequest) => {
  const json = await req.json();
  const body = createBrandSchema.parse(json);

  // Normalize the name to lowercase to enforce case-insensitive uniqueness.
  const normalizedName = body.name.trim().toLowerCase();

  try {
    const [brand] = await db.insert(Brand).values({ name: normalizedName }).returning();

    return api.json(api.SuccessResponse(brand, null, "Brand created successfully"), 201);
  } catch (err: any) {
    // Handle unique constraint violation gracefully.
    if (err?.code === "23505") {
      return api.json(api.ErrorResponse("Brand name already exists", 409), 409);
    }

    throw err;
  }
});
