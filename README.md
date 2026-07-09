# Call Prospect Suite

A Chrome extension + Next.js dashboard for recording sales calls, translating notes to English, categorizing leads, estimating closing probability, and managing follow-up reminders.

## What is included

- **Chrome extension** (`extension/`) — captures tab audio and uploads the recording.
- **Next.js app** (`app/`) — dashboard, calendar, and API routes.
- **Supabase schema** (`supabase/schema.sql`) — tables and storage bucket.

## Prerequisites

- Node.js 18+
- A Supabase project
- An OpenAI API key

## Setup

1. Copy environment variables:

   ```bash
   cp .env.local.example .env.local
   ```

   Fill in your Supabase and OpenAI credentials.

2. Run the SQL in `supabase/schema.sql` inside the Supabase SQL Editor.

3. Install dependencies:

   ```bash
   npm install
   ```

4. Run locally:

   ```bash
   npm run dev
   ```

5. Load the Chrome extension:
   - Open `chrome://extensions`
   - Enable **Developer mode**
   - Click **Load unpacked** and select the `extension` folder
   - Set the dashboard URL to `http://localhost:3000` in the popup

## Usage

1. Open the tab where your call is happening (Google Meet, Zoom web, WhatsApp Web, etc.).
2. Click the extension icon and click **Open Recorder**.
3. Enter the customer name and click **Start Recording**.
4. When finished, click **Stop**. The audio is uploaded, transcribed, translated, categorized, and scored automatically.
5. Open `http://localhost:3000/dashboard` to review and edit records.
6. Open `http://localhost:3000/calendar` to see reminders and the morning digest.

## Deployment

### Deploy the Next.js app to Vercel

1. Push the project to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Add the environment variables from `.env.local` in the Vercel dashboard.
4. Update the extension popup's dashboard URL to your deployed Vercel URL.

### Update the Chrome extension

1. Change the dashboard URL in the extension popup to your deployed URL.
2. Zip the `extension` folder.
3. Publish or load the unpacked extension in Chrome.

## Notes

- The schema currently disables Row Level Security for fast MVP development. Add Supabase Auth and RLS before sharing the app with others.
- The probability score is an AI estimate based on the prospect's stated timeline for cloud/AI solutions.
- Reminders are created only when the call is marked as "good" by the AI.
- The morning digest counts reminders due today and leads whose `last_contact_at` is older than 7 days.
