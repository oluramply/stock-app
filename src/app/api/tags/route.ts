import { NextRequest } from "next/server";
import * as api from "@/lib/server/api";
import { db } from "@/lib/server/db/drizzle";
import { Product } from "@/lib/server/db/schema";
import { withErrorHandler } from "@/lib/server/middleware";

// GET /api/tags
// Derives a distinct list of tags from the existing products table.
// This avoids the need for a dedicated Tag table while still exposing
// a server-backed source of options for the tags autocomplete.
export const GET = withErrorHandler(async (_req: NextRequest) => {
  // Fetch only the tags column to minimise the payload.
  const products = await db.query.Product.findMany({
    columns: {
      tags: true,
    },
  });

  const tagSet = new Set<string>();

  for (const product of products) {
    if (!product.tags) continue;

    // Tags are stored as a comma-separated string on the product.
    const parts = product.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    for (const tag of parts) {
      tagSet.add(tag);
    }
  }

  // Shape the response as an array of objects with a name field so the client
  // can easily normalise it into the Option type used by the autocomplete.
  const tags = Array.from(tagSet).map((name) => ({ name }));

  return api.json(api.SuccessResponse(tags));
});


