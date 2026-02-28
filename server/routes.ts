import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupBot } from "./bot";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.stats.get.path, async (req, res) => {
    const admins = await storage.getAdmins();
    const fjoinSetting = await storage.getSetting("fjoin_channel");
    res.json({
      totalAdmins: admins.length,
      fjoinSetting: fjoinSetting || null
    });
  });

  app.get(api.admins.list.path, async (req, res) => {
    const admins = await storage.getAdmins();
    res.json(admins);
  });

  // Start the bot
  setupBot();

  return httpServer;
}
