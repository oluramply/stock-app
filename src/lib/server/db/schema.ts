import { UIMessage } from "ai";
import { jsonb, serial, varchar, pgSchema, timestamp, PgTimestampConfig } from "drizzle-orm/pg-core";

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
