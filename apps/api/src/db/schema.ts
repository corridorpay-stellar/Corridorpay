import { pgTable, text, timestamp, uuid, numeric, jsonb } from "drizzle-orm/pg-core";

export const payouts = pgTable("payouts", {
  id: uuid("id").defaultRandom().primaryKey(),
  publicId: text("public_id").notNull().unique(),
  stellarAccount: text("stellar_account").notNull(),
  countryCode: text("country_code").notNull(),
  fiatCurrency: text("fiat_currency").notNull(),
  sourceAsset: text("source_asset").notNull(),
  sourceAmount: numeric("source_amount", { precision: 30, scale: 7 }).notNull(),
  payoutMethod: text("payout_method").notNull(),
  quoteId: text("quote_id").notNull(),
  anchorDomain: text("anchor_domain").notNull(),
  anchorTransactionId: text("anchor_transaction_id"),
  anchorUrl: text("anchor_url"),
  anchorStatus: text("anchor_status").notNull().default("pending_user_action"),
  destinationAmount: numeric("destination_amount", { precision: 30, scale: 7 }),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});

export const payoutEvents = pgTable("payout_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  publicId: text("public_id").notNull(),
  anchorStatus: text("anchor_status").notNull(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({})
});
