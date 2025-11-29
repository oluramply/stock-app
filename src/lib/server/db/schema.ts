import { UIMessage } from "ai";
import { relations } from "drizzle-orm";
import {
  jsonb,
  serial,
  varchar,
  pgSchema,
  timestamp,
  PgTimestampConfig,
  text,
  integer,
  AnyPgColumn,
  primaryKey,
  boolean,
} from "drizzle-orm/pg-core";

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

export const Category = stockupSchema.table(
  "category",
  {
    id: serial().primaryKey(),
    name: varchar().notNull(),
    parentId: integer().references((): AnyPgColumn => Category.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (table) => [primaryKey({ columns: [table.name, table.parentId] })]
);

export const Brand = stockupSchema.table("brand", {
  id: serial().primaryKey(),
  name: varchar().notNull().unique(),
  url: varchar(),
  logo: varchar(),
  description: text(),
  ...timestamps,
});

export const Product = stockupSchema.table("product", {
  id: serial().primaryKey(),
  name: varchar().notNull(),
  description: text(),
  isActive: boolean().notNull().default(true),
  brandId: integer().references(() => Brand.id),
  categoryId: integer().references(() => Category.id),
  ...timestamps,
});

export const CategoryRelations = relations(Category, ({ one, many }) => ({
  children: many(Category),
  parent: one(Category, { fields: [Category.parentId], references: [Category.id] }),
}));

export const ProductRelation = relations(Product, ({ one }) => ({
  brand: one(Brand),
  category: one(Category),
}));
