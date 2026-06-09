import { relations } from "drizzle-orm";
import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./users.schema.js";
import { categories } from "./categories.schema.js";

export const ticketStatusEnum = pgEnum("ticket_status", [
  "OPEN",
  "TRIAGE",
  "IN_PROGRESS",
  "WAITING",
  "RESOLVED",
  "CLOSED",
  "CANCELED",
]);

export const ticketPriorityEnum = pgEnum("ticket_priority", [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
]);

export const tickets = pgTable("tickets", {
  id: uuid("id").defaultRandom().primaryKey(),

  code: integer("code").notNull().unique(),

  title: text("title").notNull(),

  description: text("description").notNull(),

  status: ticketStatusEnum("status").default("OPEN").notNull(),

  priority: ticketPriorityEnum("priority").default("MEDIUM").notNull(),

  createdById: uuid("created_by_id")
    .notNull()
    .references(() => users.id),

  assigneeId: uuid("assignee_id").references(() => users.id),

  categoryId: uuid("category_id").references(() => categories.id),

  resolvedAt: timestamp("resolved_at"),
  closedAt: timestamp("closed_at"),
  canceledAt: timestamp("canceled_at"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const ticketsRelations = relations(tickets, ({ one }) => ({
  createdBy: one(users, {
    fields: [tickets.createdById],
    references: [users.id],
  }),
  assignee: one(users, {
    fields: [tickets.assigneeId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [tickets.categoryId],
    references: [categories.id],
  }),
}));

export type Ticket = typeof tickets.$inferSelect;
export type NewTicket = typeof tickets.$inferInsert;
