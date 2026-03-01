import { Bot } from "grammy";
import { storage } from "./storage";

export function setupBot() {
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    console.warn("TELEGRAM_BOT_TOKEN is not set. Bot is not running. Please add it to your Replit Secrets.");
    return;
  }

  const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN);

  // Initialize main owner
  const MAIN_OWNER_ID = "8162524828";
  const MAIN_OWNER_USERNAME = "indiantguser";

  storage.getAdminByUserId(MAIN_OWNER_ID).then(admin => {
    if (!admin) {
      storage.addAdmin({
        userId: MAIN_OWNER_ID,
        username: MAIN_OWNER_USERNAME,
        promotedBy: "system"
      }).catch(console.error);
    }
  });

  // Check if user is admin
  async function isAdmin(userId: string) {
    const admin = await storage.getAdminByUserId(userId);
    return !!admin;
  }

  bot.command("start", async (ctx) => {
    const message = `Namaste! 🌸\n\nI am Aira, your humble assistant, at your service. It is a true honor to meet you.\n\nPlease let me know how I may be of assistance today. I am here to ensure everything runs smoothly and gracefully, just as I do for Aman, our Founder. ✨`;
    await ctx.reply(message);
  });

  bot.command("promotebotadmin", async (ctx) => {
    const userId = ctx.from?.id.toString();
    if (!userId) return;

    const admins = await storage.getAdmins();

    // If there are admins already, only an admin can promote
    if (admins.length > 0) {
      if (!(await isAdmin(userId))) {
        await ctx.reply("My apologies, but only existing administrators have the privilege to promote others. 🙏");
        return;
      }
    }

    const target = ctx.match.trim();
    if (!target) {
      await ctx.reply("Could you kindly provide the User ID or Username of the person you'd like to promote? (e.g. /promotebotadmin 123456)");
      return;
    }

    try {
      await storage.addAdmin({
        userId: target,
        username: "Admin", // Default username
        promotedBy: userId
      });
      await ctx.reply(`Wonderful! ✨ They have been gracefully promoted to a Bot Administrator.`);
    } catch (err) {
      await ctx.reply("Oh dear, it seems they might already be an administrator, or an unexpected error occurred.");
    }
  });

  bot.command("fjoin", async (ctx) => {
    const userId = ctx.from?.id.toString();
    if (!userId) return;

    if (!(await isAdmin(userId))) {
      await ctx.reply("My deepest apologies, but this command is reserved for Bot Administrators only. 🙏");
      return;
    }

    const channel = ctx.match.trim();
    if (!channel) {
      await ctx.reply("Kindly provide the channel or group link/username/id you'd like to set. (e.g. /fjoin @MyLovelyCommunity)");
      return;
    }

    await storage.setSetting("fjoin_channel", channel);
    await ctx.reply(`Splendid! ✨ The required community channel has been elegantly set to: ${channel}`);
  });

  bot.on("message", async (ctx, next) => {
    // Welcome new members
    if (ctx.message?.new_chat_members) {
      for (const member of ctx.message.new_chat_members) {
        if (member.is_bot) continue;
        
        const firstName = member.first_name;
        const userMention = `[${firstName}](tg://user?id=${member.id})`;
        const groupName = ctx.chat.title || "this lovely space";
        const groupLink = ctx.chat.username ? `[${groupName}](https://t.me/${ctx.chat.username})` : groupName;

        const welcomeMsg = `A warm and heartfelt welcome to you, ${userMention}! 🌸\n\nIt is a true delight to have you join us here in ${groupLink}. We hope your stay is filled with wonderful conversations and pleasant moments. ✨`;
        
        try {
          await ctx.reply(welcomeMsg, { parse_mode: "Markdown" });
        } catch (e) {
          console.error("Failed to send welcome message:", e);
        }
      }
      return next();
    }

    if (ctx.chat.type === "private") {
      return next();
    }

    // Skip force join check for bots or anonymous admins or specific system IDs
    if (ctx.from?.is_bot || ctx.from?.username === "GroupAnonymousBot" || ctx.from?.id === 1087968824 || ctx.from?.id === 777000) {
      return next();
    }

    const fjoinChannel = await storage.getSetting("fjoin_channel");
    if (!fjoinChannel) {
      return next();
    }

    let isMember = false;
    try {
      // It works best if the bot is an admin in the fjoin channel
      const chatMember = await ctx.api.getChatMember(fjoinChannel, ctx.from.id);
      if (['member', 'administrator', 'creator', 'restricted'].includes(chatMember.status)) {
        isMember = true;
      }
    } catch (e) {
      // If the bot cannot check (e.g., bot not in the channel), we will assume they are not a member to enforce it
      console.error("Failed to check chat member status:", e);
    }

    if (isMember) {
      return next();
    }

    // Delete message
    try {
      await ctx.deleteMessage();
    } catch (e) {
      console.error("Failed to delete message:", e);
    }

    // Send polite message
    const mention = ctx.from.username ? `@${ctx.from.username}` : ctx.from.first_name;
    const channelUrl = fjoinChannel.startsWith('@') ? `https://t.me/${fjoinChannel.slice(1)}` : fjoinChannel;

    try {
      const replyMsg = await ctx.reply(
        `Pardon the interruption, ${mention}. 🌷\n\nBefore we begin our lovely conversations here, may I gently request that you join our community channel? It would be a true honor to have you with us. ✨`,
        { 
          reply_markup: {
            inline_keyboard: [[{ text: "Join Our Community 🌸", url: channelUrl }]]
          }
        }
      );

      // Delete the bot's warning message after 10 seconds to keep the group clean
      setTimeout(async () => {
        try {
          await ctx.api.deleteMessage(ctx.chat.id, replyMsg.message_id);
        } catch (e) {}
      }, 10000);
    } catch (e) {
      console.error("Failed to send warning message:", e);
    }
  });

  // Start polling
  bot.start({
    onStart: (botInfo) => {
      console.log(`Telegram Bot gracefully started as @${botInfo.username}`);
    }
  });
}
