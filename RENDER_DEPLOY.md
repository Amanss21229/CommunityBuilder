# Deploying Aira to Render

To deploy this project to Render, follow these steps:

## 1. Prepare your Database
Render provides Managed PostgreSQL. 
1. Create a **New PostgreSQL** database in your Render dashboard.
2. Once created, copy the **Internal Database URL** (if deploying the bot as a Web Service/Background Worker on Render) or **External Database URL**.

## 2. Create a Web Service on Render
1. Click **New +** and select **Web Service**.
2. Connect your GitHub repository.
3. Configure the following:
   - **Name**: `aira-bot` (or your choice)
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`

## 3. Configure Environment Variables
In the **Environment** tab of your Render Web Service, add:
- `DATABASE_URL`: Your PostgreSQL connection string from Step 1.
- `TELEGRAM_BOT_TOKEN`: Your bot token from @BotFather.
- `NODE_ENV`: `production`

## 4. Database Initialization
Since Render doesn't automatically run migrations, you should run the push command once.
You can do this by temporarily changing the **Start Command** to:
`npm run db:push && npm run start`
*Note: After the first successful deploy, you can change it back to `npm run start`.*

## Troubleshooting the Error in your Screenshot
The error shown in your screenshot (`dist/index.cjs:58`) was likely caused by a missing dependency in the server bundle. I have updated `script/build.ts` to include the `grammy` library in the production bundle. This should resolve the "Exited with status 1" error you encountered.
