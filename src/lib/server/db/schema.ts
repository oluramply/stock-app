import {
  text,
  jsonb,
  serial,
  varchar,
  integer,
  boolean,
  pgSchema,
  timestamp,
  PgTimestampConfig,
} from "drizzle-orm/pg-core";
import { UIMessage } from "ai";
import { relations } from "drizzle-orm";

export const stockupSchema = pgSchema("stockup");

const tzConfig: PgTimestampConfig = { withTimezone: true };

const timestamps = {
  deletedAt: timestamp(tzConfig),
  createdAt: timestamp(tzConfig).defaultNow().notNull(),
  updatedAt: timestamp(tzConfig).defaultNow().notNull(),
};

export const Message = stockupSchema.table("message", {
  id: serial().primaryKey(),
  userId: varchar().notNull(),
  providerId: varchar().unique().notNull(),
  message: jsonb().$type<UIMessage>().notNull(),
  ...timestamps,
});

export const Category = stockupSchema.table("category", {
  id: serial().primaryKey(),
  name: varchar().notNull().unique(),
  ...timestamps,
});

export const Brand = stockupSchema.table("brand", {
  id: serial().primaryKey(),
  name: varchar().notNull().unique(),
  ...timestamps,
});

export const Canonical = stockupSchema.table("canonical", {
  id: serial().primaryKey(),
  name: varchar().notNull().unique(),
  ...timestamps,
});

export const Product = stockupSchema.table("product", {
  id: serial().primaryKey(),
  name: varchar().notNull(),
  image: varchar(),
  description: text(),
  isActive: boolean().notNull().default(true),
  brandId: integer().references(() => Brand.id),
  canonicalId: integer().references(() => Canonical.id),
  categories: jsonb().default([]),
  packaging: varchar(),
  unit: integer(),
  stock: integer(),
  price: integer(),
  tags: text(),
  attributes: jsonb().default([]),
  ...timestamps,
});

export const ProductRelation = relations(Product, ({ one }) => ({
  brand: one(Brand),
  canonical: one(Canonical),
}));

export const BrandRelation = relations(Brand, ({ many }) => ({
  products: many(Product),
}));

export const CanonicalRelation = relations(Canonical, ({ many }) => ({
  products: many(Product),
}));
