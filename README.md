# Moodify

A mobile app that asks you a few questions about your mood and what you're doing, then asks Gemini for five music or podcast recommendations that fit. The app interface is in Turkish.

I wrote both sides of it: the Expo app and the Express backend behind it. The decision I care most about is that the Gemini key never goes near the phone. The app doesn't talk to Google at all, it posts the answers to my own endpoint, and that endpoint owns the key and the prompt. Getting the model's output usable took the longest. Gemini kept wrapping its JSON in markdown fences, so the backend strips those before parsing, and retries up to three times when a call fails, because it failed often enough during testing to be worth handling.

## How it works

Four multiple choice questions first: music or podcast, your current mood, what you're doing right now, language preference. Then you pick one of two paths. Either get recommendations immediately, or answer four open ended questions before that (what's been on your mind, what you want out of the session, the mood you want to end up in, styles you already like). I added the second path because four buttons don't say much about a person, and the free text answers change the recommendations noticeably.

The backend maps the option ids to Turkish phrases, builds the prompt, calls `gemini-2.5-flash`, and returns a short paragraph explaining the picks plus five recommendations, each with an artist, a title and a one sentence reason.

Auth is email and password through Supabase. I also built the profile screen: you can set a username, and pick either an emoji avatar or upload your own photo, which goes to a Supabase Storage bucket through `expo-image-picker`.

## Running it

You need Node, Expo Go or a simulator, a Gemini API key, and a Supabase project.

```bash
cd backend && npm install
cp .env.example .env   # put your GEMINI_API_KEY in it
node server.js         # port 3000; server.js hardcodes it, so PORT in .env is ignored
```

```bash
cd mobile && npm install
npx expo start
```

Two things you have to set by hand. There's no `.env.example` in `mobile/` yet, so create `mobile/.env` with `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Then open `mobile/utils/mockAI.ts` and change `BACKEND_URL` to your machine's LAN IP. It's hardcoded to `http://192.168.1.7:3000`, which is my network, not yours. `localhost` won't work either, since the request comes from your phone.

## Supabase setup

The app expects a `profiles` table and a public `avatars` bucket. The code doesn't create either one, so run this in the SQL editor first:

```sql
create table profiles (
  user_id uuid primary key references auth.users on delete cascade,
  kullanici_adi text unique,
  avatar_emoji text default '🎵',
  avatar_url text
);
```

You also need a trigger that inserts a `profiles` row on signup. Without it, saving a username or avatar does nothing: I only ever call `update`, never `insert`, so for a new user the update matches zero rows and fails quietly. I know about it, it's next on my list.

## What's not done yet

The Spotify button on the profile screen shows a "coming soon" alert and nothing else. The two counters beside it are hardcoded to zero, because recommendations aren't stored anywhere, so there's no history either, and the calendar the welcome screen mentions doesn't exist. The `explore` tab and `modal.tsx` came with the Expo template and I haven't removed them.

Built with React Native, Expo Router and TypeScript on the front, Express on Node, the Google Gemini API, and Supabase for auth, profiles and avatar storage.
