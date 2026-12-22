import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const WORKOUT_TYPES = ["with_trainer", "solo", "group"] as const;
/** package: covered by a trainer package; single: paid one by one; none: no extra cost. */
export const BILLING = ["none", "package", "single"] as const;
export const PAYMENT_METHODS = ["cash", "card", "transfer"] as const;
export const MEMBERSHIP_TYPES = ["month", "quarter", "half_year", "year"] as const;

// Money is stored in minor units (kopiykas); dates as YYYY-MM-DD.

export const trainers = sqliteTable("trainers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
});

export const workouts = sqliteTable("workouts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  type: text("type", { enum: WORKOUT_TYPES }).notNull(),
  trainerId: integer("trainer_id").references(() => trainers.id),
  billing: text("billing", { enum: BILLING }).notNull().default("none"),
  priceMinor: integer("price_minor"),
  currency: text("currency").notNull().default("UAH"),
  paidDate: text("paid_date"),
  paymentMethod: text("payment_method", { enum: PAYMENT_METHODS }),
  durationMin: integer("duration_min"),
  focus: text("focus"),
  notes: text("notes"),
});

export const memberships = sqliteTable("memberships", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type", { enum: MEMBERSHIP_TYPES }).notNull(),
  paidDate: text("paid_date").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  amountMinor: integer("amount_minor").notNull(),
  currency: text("currency").notNull().default("UAH"),
});

export const packages = sqliteTable("packages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  trainerId: integer("trainer_id").notNull().references(() => trainers.id),
  paidDate: text("paid_date").notNull(),
  sessions: integer("sessions").notNull(),
  amountMinor: integer("amount_minor").notNull(),
  currency: text("currency").notNull().default("UAH"),
  paymentMethod: text("payment_method", { enum: PAYMENT_METHODS }),
});

export type Workout = typeof workouts.$inferSelect;
export type Membership = typeof memberships.$inferSelect;
export type Package = typeof packages.$inferSelect;
export type Trainer = typeof trainers.$inferSelect;
