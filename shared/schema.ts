import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const botAdmins = pgTable("bot_admins", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  username: text("username"),
  promotedBy: text("promoted_by"),
  promotedAt: timestamp("promoted_at").defaultNow(),
});

export const botSettings = pgTable("bot_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
});

export const insertBotAdminSchema = createInsertSchema(botAdmins).omit({ id: true, promotedAt: true });
export type BotAdmin = typeof botAdmins.$inferSelect;
export type InsertBotAdmin = z.infer<typeof insertBotAdminSchema>;

export const insertBotSettingSchema = createInsertSchema(botSettings).omit({ id: true });
export type BotSetting = typeof botSettings.$inferSelect;
export type InsertBotSetting = z.infer<typeof insertBotSettingSchema>;
