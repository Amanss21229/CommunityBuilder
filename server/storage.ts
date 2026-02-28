import { db } from "./db";
import { botAdmins, botSettings, type BotAdmin, type InsertBotAdmin, type BotSetting, type InsertBotSetting } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getAdmins(): Promise<BotAdmin[]>;
  getAdminByUserId(userId: string): Promise<BotAdmin | undefined>;
  addAdmin(admin: InsertBotAdmin): Promise<BotAdmin>;
  getSetting(key: string): Promise<string | undefined>;
  setSetting(key: string, value: string): Promise<BotSetting>;
}

export class DatabaseStorage implements IStorage {
  async getAdmins(): Promise<BotAdmin[]> {
    return await db.select().from(botAdmins);
  }

  async getAdminByUserId(userId: string): Promise<BotAdmin | undefined> {
    const [admin] = await db.select().from(botAdmins).where(eq(botAdmins.userId, userId));
    return admin;
  }

  async addAdmin(admin: InsertBotAdmin): Promise<BotAdmin> {
    const [newAdmin] = await db.insert(botAdmins).values(admin).returning();
    return newAdmin;
  }

  async getSetting(key: string): Promise<string | undefined> {
    const [setting] = await db.select().from(botSettings).where(eq(botSettings.key, key));
    return setting?.value;
  }

  async setSetting(key: string, value: string): Promise<BotSetting> {
    const [setting] = await db.insert(botSettings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: botSettings.key,
        set: { value }
      })
      .returning();
    return setting;
  }
}

export const storage = new DatabaseStorage();
