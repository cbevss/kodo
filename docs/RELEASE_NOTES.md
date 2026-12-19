## Kodo 1.3.2

- The account holding the Founder badge has unlimited gems. Nothing changes for anyone else.

## Kodo 1.3.1

Badges got a makeover.

- **Badges have five tiers.** The easy ones are plain. Each tier up adds more: bronze, silver with a glint, glowing
  gold, and a turning ring of colour with sparks for the hardest.
- **Badges that level up.** Related badges are now one badge with levels, such as the streak badge (3, 7, 30, 100
  and 365 days) and one badge per language with five levels. The badge changes look as it levels up and says
  what the next level asks for. A pinned badge follows the level you have reached.
- **Special badges are animated**, each in its own colours. Two new ones: Fox Keeper and Ship It.
- Animations follow the Animations switch in Settings and the system reduced-motion setting.

## Kodo 1.3.0

Usernames, public profiles and pinned badges.

- **Pick a username when you sign up.** It is separate from your display name: the username is how people find
  you, the display name is what they see and can be anything.
- **Sign in with your username or your email.** Either works in the same box.
- **Public profiles.** Look anyone up by username from the Friends screen, or share your own link
  (`kodofox.com/app/?u=yourname`). A profile shows the name, fox, streak, level, languages and badges, never an
  email. Settings has a switch to show yours to friends only.
- **Pinned badges.** Choose up to six badges to show at the top of your profile.
- **Special badges.** A few badges cannot be earned in the app and are handed out by Kodo's founder.

If you run your own cloud project, run `supabase/schema.sql` once more. Until you do, username sign-in and
profile lookup say they are not switched on yet, and everything else keeps working. To hand out a special
badge, run `select public.badge_grant('username', 'founder');` in the SQL Editor (ids: founder, setter, one,
team, tester, champion).

## Kodo 1.2.0

Every course has been rewritten from the first line, and Kodo now teaches before it asks.

- **Lessons that teach.** Each lesson opens with short cards: one idea, a worked example and what it prints.
  The questions that follow only use what the cards showed. You can reopen the cards at any point in a lesson.
- **Far more to learn.** Every language now has 4 sections, 20 units and at least 100 lessons, up from 24. Each unit
  ends with a review lesson. That is over 1,600 lessons across the sixteen languages.
- **Start where you belong.** A new course asks how well you know the language. Pick anything above
  beginner and a short check places you at the right section.
- **A new lesson screen.** The lesson, your progress through it and the fox sit in a side panel, and the
  working sheet has room for the code.
- **Switch languages from the map.** The languages you are learning sit in a strip above the map. Each keeps
  its own progress.
- **Reset one course.** Settings now resets only the language you have open. XP, streak, gems and badges stay.
- **Badges.** Over 140 of them, five per language, shown on your profile.
- **Many more achievements.** 36, each with several tiers.
- **Profiles show your languages**, both the ones in progress and the ones finished. Friends can open each
  other's profile to see them.
- **Fits a phone.** The web app at kodofox.com/app now has a phone layout: tabs along the bottom, one column,
  and a map that runs down the screen. Nothing scrolls sideways.

Two things to know when updating:

- Lesson progress from 1.1 does not carry over, because the old lessons no longer exist. XP, level, streak,
  gems, outfits, league and friends are all kept. Each course asks where you would like to start.
- If you run your own cloud project, run `supabase/schema.sql` once more so friends can see languages and
  badges. Everything else works without it.

## Kodo 1.1.1

A small fix on top of 1.1.0.

- Creating an account with an email address that already has one now says so, instead of waiting for a code
  that is never sent.
- The code screens have a **Send the code again** button.

Installed copies of 1.1.0 update themselves. Everything below is what 1.1.0 brought.

## Kodo 1.1.0

Optional cloud save. Create a free account in Settings to keep your progress online, pick it up on another
computer and see real learners in your league. Kodo still works fully offline, and an account is never required.

- Accounts with email and password, password reset by emailed code, and account deletion
- Progress merges across computers: nothing you earned is lost when two devices disagree
- Real league rivals when signed in; simulated learners fill the remaining places
- Database backups to a private Discord channel, with a checked restore script
- **New look**: the learning path is now a map. Each unit is a sheet with a course of numbered controls, and
  the whole app uses one set of map colours, bundled fonts and icons. Light is the default theme for new installs;
  your existing theme choice is kept.
- **Friends**: choose a username, add friends, see their streaks, keep a streak together on the days you both
  finish a lesson, and send each other gems. Needs a free account.
- **Unlimited hearts**: wrong answers no longer cost hearts, so a lesson can never lock you out. The heart
  refill is gone from the shop. Legendary attempts and unit tests keep their three lives.
- **Auto update**: from this version on, Kodo downloads new releases by itself and installs them when you restart.
  Coming from 1.0.0, install this one by hand; it is the last time. Switch it off in Settings → Updates.

### Download

| Platform | File | How to install |
|---|---|---|
| Windows 10/11 (64-bit) | `Kodo-Setup-1.1.0-windows-x64.exe` | Run the installer. Windows SmartScreen may warn because the installer is not code-signed: choose **More info**, then **Run anyway**. |
| Linux (any distro, 64-bit) | `Kodo-1.1.0-linux-x86_64.AppImage` | `chmod +x Kodo-*.AppImage` and run it. |
| Debian / Ubuntu (64-bit) | `Kodo-1.1.0-linux-amd64.deb` | `sudo apt install ./Kodo-1.1.0-linux-amd64.deb` |

`SHA256SUMS.txt` lists a checksum for every file.

### What is in it

- 16 languages: Python, JavaScript, TypeScript, HTML & CSS, SQL, Java, C#, C++, C, Go, Rust, Kotlin, Swift, PHP, Ruby and Bash
- 96 units, 384 lessons and about 1,600 exercises across eight exercise types
- Hearts, XP, streaks with streak freezes, gems, daily quests, a monthly challenge, weekly leagues, achievements, legendary lessons, unit chests and a shop
- Kodo the fox, with moods and unlockable outfits
- Dark and light themes, keyboard shortcuts, sound effects, progress export and import
- No account, no ads, no tracking, no network access needed
