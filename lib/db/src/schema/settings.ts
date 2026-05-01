import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSettingSchema = createInsertSchema(settingsTable).omit({ updatedAt: true });
export type InsertSetting = z.infer<typeof insertSettingSchema>;
export type Setting = typeof settingsTable.$inferSelect;

// Default settings keys
export const SETTING_KEYS = {
  PHONE_1: "phone_1",
  PHONE_2: "phone_2",
  FACEBOOK_URL: "facebook_url",
  INSTAGRAM_URL: "instagram_url",
  MAPS_URL: "maps_url",
  BANNER_TEXT: "banner_text",
  BANNER_ENABLED: "banner_enabled",
} as const;
