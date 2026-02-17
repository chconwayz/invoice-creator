import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const invoiceItemSchema = z.object({
  id: z.string(),
  description: z.string(),
  quantity: z.number(),
  rate: z.number(),
});

export type InvoiceItem = z.infer<typeof invoiceItemSchema>;

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  invoiceNumber: text("invoice_number").notNull(),
  date: text("date").notNull(),
  dueDate: text("due_date").notNull(),
  fromName: text("from_name").notNull().default(''),
  fromEmail: text("from_email").notNull().default(''),
  fromAddress: text("from_address").notNull().default(''),
  toName: text("to_name").notNull().default(''),
  toEmail: text("to_email").notNull().default(''),
  toAddress: text("to_address").notNull().default(''),
  items: jsonb("items").notNull().$type<InvoiceItem[]>(),
  notes: text("notes").notNull().default(''),
  currency: text("currency").notNull().default('USD'),
  taxRate: real("tax_rate").notNull().default(0),
  logoUrl: text("logo_url"),
  status: text("status").notNull().default('draft'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
});

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;
