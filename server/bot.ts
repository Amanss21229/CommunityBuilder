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
    const message = `*Namaste!* 🌸
✨ ━━━━━━━━━━━━━━━ ✨
*नमस्ते!* 🙏

I am Aira, your humble assistant, at your service. It is a true honor to meet you. ✨
✨ ━━━━━━━━━━━━━━━ ✨
मैं आयरा हूँ, आपकी विनम्र सहायक। आपसे मिलकर मुझे बहुत खुशी हुई। ✨

Please let me know how I may be of assistance today. I am here to ensure everything runs smoothly and gracefully, just as I do for Aman, our Founder. ✨
✨ ━━━━━━━━━━━━━━━ ✨
कृपया मुझे बताएं कि मैं आज आपकी क्या सहायता कर सकती हूँ। मैं यहाँ सब कुछ सुचारू रूप से चलाने के लिए हूँ, जैसे मैं हमारे संस्थापक अमन के लिए करती हूँ। ✨`;
    await ctx.reply(message, { parse_mode: "Markdown" });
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

  bot.on("message:new_chat_members", async (ctx) => {
    for (const member of ctx.message.new_chat_members) {
      if (member.is_bot) continue;

      const firstName = member.first_name;
      const userMention = `[${firstName}](tg://user?id=${member.id})`;
      const groupName = ctx.chat.title || "this lovely space";
      const groupLink = ctx.chat.username ? `[${groupName}](https://t.me/${ctx.chat.username})` : groupName;

      const welcomeMsg = `*A warm and heartfelt welcome to you, ${userMention}!* 🌸
✨ ━━━━━━━━━━━━━━━ ✨
*आपका यहाँ हार्दिक स्वागत है, ${firstName}!* 🌷

It is a true delight to have you join us here in ${groupLink}. We hope your stay is filled with wonderful conversations and pleasant moments. ✨
✨ ━━━━━━━━━━━━━━━ ✨
हमें आपको ${groupName} में पाकर बहुत खुशी हुई है। हम आशा करते हैं कि यहाँ आपका समय सुखद और शानदार रहेगा। ✨`;

      try {
        await ctx.reply(welcomeMsg, { parse_mode: "Markdown" });
      } catch (e) {
        console.error("Failed to send welcome message:", e);
      }
    }
  });

  bot.command("game", async (ctx) => {
    const games = ["🎲", "🎯", "🏀", "⚽", "🎳", "🎰"];
    const randomGame = games[Math.floor(Math.random() * games.length)];
    const msg = `*Let's have some fun!* 🎮
✨ ━━━━━━━━━━━━━━━ ✨
*चलिए कुछ मज़ा करते हैं!* 🎲

I am sending a ${randomGame} for you. Let's see your luck! ✨
✨ ━━━━━━━━━━━━━━━ ✨
मैं आपके लिए एक ${randomGame} भेज रही हूँ। देखते हैं आपकी किस्मत कैसी है! ✨`;
    
    await ctx.reply(msg, { parse_mode: "Markdown" });
    await ctx.replyWithDice(randomGame as any);
  });

  const ludoGames = new Map<string, {
    players: { id: number, name: string }[],
    status: 'waiting' | 'playing',
    turn: number,
    rolls: number[]
  }>();

  const compliments = [
    "Wah! What a graceful roll! ✨",
    "Simply brilliant, dear! 🌸",
    "You have the luck of a champion! 🏆",
    "A truly elegant move. 🌷"
  ];
  const sarcasms = [
    "Oh, a 1? How... unique. 🙃",
    "Is the dice heavy today, dear? 😂",
    "Practicing for a record-breaking low score? 📉",
    "Well, at least you tried. That's what matters. ✨"
  ];
  const roasts = [
    "My grandmother rolls faster than this. 👵💨",
    "Are you playing Ludo or a waiting game? 🥱",
    "The dice is crying because of you. 🎲😭",
    "Maybe stick to Snakes and Ladders? 🐍"
  ];

  function getExpression(roll: number) {
    if (roll === 6) return compliments[Math.floor(Math.random() * compliments.length)];
    if (roll === 1) return roasts[Math.floor(Math.random() * roasts.length)];
    return Math.random() > 0.5 ? sarcasms[Math.floor(Math.random() * sarcasms.length)] : "A steady move forward. ✨";
  }

  bot.command("ludo", async (ctx) => {
    const chatId = ctx.chat.id.toString();
    const game = ludoGames.get(chatId);

    if (game && game.status === 'playing') {
      await ctx.reply("A match is already in progress. Let's wait for its graceful conclusion! ✨");
      return;
    }

    ludoGames.set(chatId, {
      players: [{ id: ctx.from!.id, name: ctx.from!.first_name }],
      status: 'waiting',
      turn: 0,
      rolls: []
    });

    const msg = `*Welcome to Aira's Ludo Lounge!* 🎲
✨ ━━━━━━━━━━━━━━━ ✨
*आयरा के लूडो लाउंज में आपका स्वागत है!* 🏆

*Rules & How to Play:*
1. Only real humans can join (No bots or anonymous souls! 🤖).
2. Max 7 players can compete for glory.
3. Roll a 6 to get an extra turn!
4. Be patient and wait for your turn.

✨ ━━━━━━━━━━━━━━━ ✨
*नियम और खेलने का तरीका:*
1. केवल असली इंसान ही जुड़ सकते हैं।
2. अधिकतम 7 खिलाड़ी मुकाबला कर सकते हैं।
3. 6 आने पर आपको एक और बारी मिलेगी!
4. धैर्य रखें और अपनी बारी का इंतज़ार करें।

Click below to join this elegant circle. We need at least 2 players. ✨`;
    
    await ctx.reply(msg, {
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [[{ text: "Join Match 🎲 | शामिल हों", callback_data: "join_ludo" }]]
      }
    });
  });

  bot.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;
    const chatId = ctx.chat?.id.toString();
    if (!chatId) return;

    if (data === "join_ludo") {
      const game = ludoGames.get(chatId);
      if (!game || game.status === 'playing') return;

      if (ctx.from.is_bot || ctx.from.username === "GroupAnonymousBot") {
        await ctx.answerCallbackQuery("My apologies, but only visible humans may join. 🙏");
        return;
      }

      if (game.players.find(p => p.id === ctx.from.id)) {
        await ctx.answerCallbackQuery("You are already in the circle, dear. ✨");
        return;
      }

      if (game.players.length >= 7) {
        await ctx.answerCallbackQuery("The lounge is full! Perhaps the next round? 🙏");
        return;
      }

      game.players.push({ id: ctx.from.id, name: ctx.from.first_name });
      await ctx.answerCallbackQuery("Welcome to the match! 🌸");

      const playerList = game.players.map((p, i) => `${i + 1}. ${p.name}`).join("\n");
      const msg = `*Competitors Gathering:* 🏆
✨ ━━━━━━━━━━━━━━━ ✨
*खिलाड़ियों का जमावड़ा:* 👤

${playerList}

We have ${game.players.length}/7 players. Shall we begin? ✨`;

      await ctx.editMessageText(msg, {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [{ text: "Join Match 🎲 | शामिल हों", callback_data: "join_ludo" }],
            [{ text: "Start Match 🚀 | शुरू करें", callback_data: "start_ludo" }]
          ]
        }
      });
    }

    if (data === "start_ludo") {
      const game = ludoGames.get(chatId);
      if (!game || game.status === 'playing') return;

      if (game.players.length < 2) {
        await ctx.answerCallbackQuery("We need a duo at least to begin! 🙏");
        return;
      }

      game.status = 'playing';
      const currentPlayer = game.players[game.turn];
      const msg = `*The Match Begins!* 🚀
✨ ━━━━━━━━━━━━━━━ ✨
*मैच शुरू होता है!* 🏆

First up is ${currentPlayer.name}. May the odds be in your favor! ✨
✨ ━━━━━━━━━━━━━━━ ✨
सबसे पहले ${currentPlayer.name} की बारी है। शुभकामनाएँ! ✨`;

      await ctx.editMessageText(msg, {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: `Roll Dice 🎲 | पासा फेंकें`, callback_data: "roll_ludo" }]]
        }
      });
    }

    if (data === "roll_ludo") {
      const game = ludoGames.get(chatId);
      if (!game || game.status !== 'playing') return;

      const currentPlayer = game.players[game.turn];
      if (ctx.from.id !== currentPlayer.id) {
        await ctx.answerCallbackQuery("Patience is a virtue, dear. Wait for your turn. 🙏");
        return;
      }

      const roll = Math.floor(Math.random() * 6) + 1;
      const diceEmojis = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
      const expression = getExpression(roll);
      
      let nextTurnMsg = "";
      if (roll === 6) {
        nextTurnMsg = "A 6! You get to roll again, lucky soul! 🎲";
      } else {
        game.turn = (game.turn + 1) % game.players.length;
        const nextPlayer = game.players[game.turn];
        nextTurnMsg = `Next up: ${nextPlayer.name}. 🌸`;
      }

      const msg = `${currentPlayer.name} rolled a ${diceEmojis[roll]} (${roll})!
_${expression}_

✨ ━━━━━━━━━━━━━━━ ✨
${currentPlayer.name} ने ${roll} फेंका! 🎲

${nextTurnMsg}
✨ ━━━━━━━━━━━━━━━ ✨
अगली बारी ${game.players[game.turn].name} की है। ✨`;

      await ctx.editMessageText(msg, {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [{ text: `Roll Dice 🎲 | पासा फेंकें`, callback_data: "roll_ludo" }],
            [{ text: "End Match 🛑 | मैच समाप्त करें", callback_data: "end_ludo" }]
          ]
        }
      });
    }

    if (data === "end_ludo") {
      const game = ludoGames.get(chatId);
      if (!game) return;
      
      const admin = await isAdmin(ctx.from.id.toString());
      if (ctx.from.id !== game.players[0].id && !admin) {
        await ctx.answerCallbackQuery("Only the host or an admin can end this gathering. 🙏");
        return;
      }

      ludoGames.delete(chatId);
      await ctx.editMessageText("*The match has been gracefully concluded.* ✨\n*मैच समाप्त हो गया है।* 🙏", { parse_mode: "Markdown" });
    }
  });

  bot.on("message", async (ctx, next) => {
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

    const warningMsg = `*Pardon the interruption, ${mention}.* 🌷
✨ ━━━━━━━━━━━━━━━ ✨
*क्षमा करें, ${ctx.from.first_name}।* 🙏

Before we begin our lovely conversations here, may I gently request that you join our community channel? It would be a true honor to have you with us. ✨
✨ ━━━━━━━━━━━━━━━ ✨
यहाँ हमारी प्यारी बातचीत शुरू करने से पहले, क्या मैं आपसे हमारे कम्युनिटी चैनल में शामिल होने का विनम्र अनुरोध कर सकती हूँ? आपका हमारे साथ होना हमारे लिए सम्मान की बात होगी। ✨`;

    try {
      const replyMsg = await ctx.reply(warningMsg,
        { 
          parse_mode: "Markdown",
          reply_markup: {
            inline_keyboard: [[{ text: "Join Our Community 🌸 | शामिल हों", url: channelUrl }]]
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
