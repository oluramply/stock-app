import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import * as api from "@/lib/server/api";
import { db } from "@/lib/server/db/drizzle";
import { Brand, Canonical, Product } from "@/lib/server/db/schema";
import { withErrorHandler } from "@/lib/server/middleware";
import { z } from "zod";

// Zod schema to validate the incoming product payload on the server.
const productCreateSchema = z.object({
  name: z.string().min(1),
  canonicalName: z
    .object({
      label: z.string(),
      value: z.string(),
    })
    .optional(),
  description: z.string().optional(),
  brand: z
    .object({
      label: z.string(),
      value: z.string(),
    })
    .optional(),
  categories: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
      })
    )
    .default([]),
  tags: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
      })
    )
    .default([]),
  packaging: z
    .object({
      label: z.string(),
      value: z.string(),
    })
    .optional(),
  packagingUnit: z.number().optional(),
  stockValue: z.number().optional(),
  unitPrice: z.number().optional(),
  attributes: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        value: z.string(),
      })
    )
    .default([]),
});

// Helper to find or create a brand by name and return its id.
async function getOrCreateBrandId(name: string | undefined | null) {
  if (!name) return undefined;

  const existing = await db.query.Brand.findFirst({
    where: eq(Brand.name, name),
  });

  if (existing) return existing.id;

  const [inserted] = await db.insert(Brand).values({ name }).returning({ id: Brand.id });

  return inserted?.id;
}

// Helper to find or create a canonical record by name and return its id.
async function getOrCreateCanonicalId(name: string | undefined | null) {
  if (!name) return undefined;

  const existing = await db.query.Canonical.findFirst({
    where: eq(Canonical.name, name),
  });

  if (existing) return existing.id;

  const [inserted] = await db.insert(Canonical).values({ name }).returning({ id: Canonical.id });

  return inserted?.id;
}

export const POST = withErrorHandler(async (req: NextRequest) => {
  // Parse and validate the incoming request body.
  const json = await req.json();
  const body = productCreateSchema.parse(json);

  // Resolve foreign keys for brand and canonical names.
  const brandId = await getOrCreateBrandId(body.brand?.label ?? body.brand?.value);
  const canonicalId = await getOrCreateCanonicalId(body.canonicalName?.label ?? body.canonicalName?.value);

  // Map client payload into the Product table shape.
  const [product] = await db
    .insert(Product)
    .values({
      name: body.name,
      description: body.description,
      brandId,
      canonicalId,
      // Store categories and attributes as JSONB for flexibility.
      categories: body.categories,
      attributes: body.attributes,
      // Store packaging by its value (e.g., "box", "bottle").
      packaging: body.packaging?.value,
      // Numeric fields mapped directly to integer columns.
      unit: body.packagingUnit,
      stock: body.stockValue,
      price: body.unitPrice,
      // Join tag values into a comma-separated string for now.
      tags: body.tags.map((t) => t.value).join(","),
    })
    .returning();

  return api.json(api.SuccessResponse(product, null, "Product created successfully"), 201);
});
