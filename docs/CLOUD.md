# Cloud save, accounts and real leagues

Kodo runs fully offline out of the box. This guide switches on the optional online part:

- **Accounts** (email and password) so progress follows a learner to any computer
- **Cloud save** that merges with the local save instead of overwriting it
- **Real league rivals**: signed-in learners in the same league see each other; simulated learners fill the empty places
- **Backups to Discord**, posted by the BEV bot and controlled from the BEV site's Admin page

It uses [Supabase](https://supabase.com) (hosted Postgres with sign-in built in). The free tier is enough to start.
Menu names in the Supabase dashboard move around from time to time; the settings themselves are stable.

## 1. Create the project

1. Sign in at supabase.com and create a new project. Pick the region closest to your learners.
2. Supabase asks for a database password. Generate one and keep it in a password manager. Kodo never needs it.

## 2. Create the tables

Open **SQL Editor**, start a new query, paste the whole of [`supabase/schema.sql`](../supabase/schema.sql) and run it.
It is safe to run again later: every statement checks before it creates.

What it sets up:

| Thing | Purpose |
|---|---|
| `saves` | One row per account: the whole Kodo save as JSON, plus a revision number |
| `league_scores` | One row per account per week: XP for the real leaderboard |
| `save_push()` | Writes a save only if the app has seen the newest revision, so two devices cannot overwrite each other |
| `league_report()` | Records weekly XP (with a speed limit) and returns the learner's league board |
| `delete_account()` | Lets a learner erase their own account and everything stored for it |

Row level security is on for both tables. A learner can only read and write their own save, and nobody can read
`league_scores` directly.

## 3. Set up sign-in emails

In **Authentication**:

1. Make sure the **Email** provider is enabled.
2. Decide about **Confirm email**:
   - **Off** is the simplest: a new account works straight away.
   - **On** is safer against typos. Kodo then asks for the code from the email.
3. Open **Email templates** and add this line to both **Confirm signup** and **Reset password**:

   ```
   Your Kodo code: {{ .Token }}
   ```

   Kodo is a desktop app, so it cannot receive the link Supabase sends by default. The code is what learners type
   into the app. Password reset only works once this line is in the Reset password template.
4. Set up **custom SMTP** before real people sign up. Supabase's built-in sender is for testing and only sends a
   few emails an hour. Any provider works (Resend, Postmark, SES and so on).

## 4. Point the app at the project

In **Project Settings → API keys**, copy the **Project URL** and the **publishable** key (older projects call it
the `anon` `public` key). Put them in [`src/js/config.js`](../src/js/config.js):

```js
K.CLOUD = {
  url: 'https://YOUR-PROJECT.supabase.co',
  key: 'YOUR-PUBLISHABLE-KEY'
};
```

That key is designed to be public: it ships inside the app, and row level security is what protects the data.
**Never put the secret (`service_role`) key in the app or in this repository.**

Then:

```bash
npm test                 # everything still passes
npm start                # Settings now shows "Cloud save"
git commit -am "Switch on cloud save"
git tag v1.1.0 && git push origin main v1.1.0     # builds and publishes the installers
```

## 5. Backups to Discord (BEV bot)

The bot reads Kodo's tables through Supabase's API and posts a compressed copy to a private Discord channel, on
the schedule set on the BEV site's Admin page.

1. In Supabase, copy the **secret** key (older projects: `service_role`). It can read every row, so treat it like
   a password.
2. In the bot's hosting dashboard, add these environment variables and redeploy:

   | Variable | Value |
   |---|---|
   | `KODO_SUPABASE_URL` | `https://YOUR-PROJECT.supabase.co` |
   | `KODO_SUPABASE_SERVICE_KEY` | the secret key |
   | `KODO_BACKUP_CHANNEL_ID` | optional: a private channel's ID. Without it, copies go to `BACKUP_CHANNEL_ID` |

3. On the BEV site open **Admin → Kodo backups**. Press **Back up now**, then set how often to back up and how
   long to keep copies. Pausing stops the schedule; **Back up now** still works.

Each backup is one gzipped JSON file, split into parts under Discord's upload limit, with its SHA-256 and row
counts in the message. It contains progress and league scores. It contains **no email addresses or passwords**:
those live in Supabase's own auth tables, which the backup never reads.

Because every scheduled backup reads the database, it should also stop a free-tier project from being paused for
inactivity. Supabase decides what counts as activity, so check the project after the first quiet week.

### Restoring

Download every part of one backup into an empty folder, then:

```bash
node scripts/restore-backup.js <folder>            # checks the copy and prints its SHA-256; changes nothing
```

To put the rows back, set `KODO_SUPABASE_URL` and `KODO_SUPABASE_SERVICE_KEY` in your terminal and add `--write`.
Rows are matched by account, so restoring twice is safe, and nothing is ever deleted. A backup holds progress, not
accounts: if the whole project was lost, learners sign up again with the same email before their rows can be
restored, because a row needs its account to exist.

## How syncing behaves

- The local save always works, online or not. Syncing happens a few seconds after a change, every five minutes,
  and when the computer comes back online.
- When two devices disagree, nothing a learner earned is dropped: lessons, XP, streak records, achievements and
  outfits take the best of both. Gems, hearts and settings follow the device used most recently.
- **Reset all progress** wins outright on every device, so old progress cannot creep back.
- Signing in on a computer that has guest progress adds that progress to the account. Signing in with a
  different account on the same computer never mixes the two.
- League XP is reported with a server-side speed limit. That stops casual cheating; it is not tamper-proof,
  because lessons are checked on the learner's computer.

## Friends

The second half of `supabase/schema.sql` adds public profiles, friend requests, friend streaks and gem gifts.
If your project was set up before that was added, paste the whole file into the SQL Editor and run it again;
it is safe to run twice. Until then the Friends screen says friends are not switched on, and everything
else keeps working.

- A learner picks a username. Friends see that, their display name, fox outfit, XP, streak, the languages
  they are learning with percent done, and how many badges they hold. Never the email.
- Sharing languages and badges was added in 1.2. It needs `supabase/schema.sql` run once more (it adds two
  columns and the `profile_share` function). Until then friends simply show no languages.
- Adding a friend needs their exact username; there is no search or directory.
- A friend streak counts the days in a row on which both friends finished a lesson.
- A gift is 10, 25, 50 or 100 gems, five gifts a day. Gems live in each learner's own save, so the server
  cannot check the sender's balance; the limits keep that from mattering much.
- Nobody can read the four tables directly. The app only uses the functions, and they never return account ids.
- The Discord backup covers `saves` and `league_scores`. The friends tables are not in it yet.
