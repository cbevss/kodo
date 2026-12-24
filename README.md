<p align="center">
  <img src="build/icon.png" width="128" alt="Kodo the fox">
</p>

<h1 align="center">Kodo</h1>

<p align="center">
  <b>Learn to code in bite-sized lessons.</b><br>
  A free, offline, gamified coding tutor for Windows, Linux and Android. Sixteen languages, one friendly fox.
</p>

<p align="center">
  <a href="https://github.com/cbevss/kodo/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/cbevss/kodo"></a>
  <a href="https://github.com/cbevss/kodo/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/cbevss/kodo/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-8b5cf6"></a>
</p>

![The learning path](docs/03-learn.png)

## Download

Grab the installer for your system from the **[latest release](https://github.com/cbevss/kodo/releases/latest)**.

| Platform | File | Install |
|---|---|---|
| Windows 10/11, 64-bit | `Kodo-Setup-<version>-windows-x64.exe` | Run it and follow the installer. |
| Linux, any distro, 64-bit | `Kodo-<version>-linux-x86_64.AppImage` | `chmod +x Kodo-*.AppImage`, then run it. |
| Debian and Ubuntu, 64-bit | `Kodo-<version>-linux-amd64.deb` | `sudo apt install ./Kodo-*.deb` |
| Android 8 and newer | `Kodo-<version>-android.apk` | Open it on the phone and allow your browser to install apps. |

The Windows installer is not code-signed, so SmartScreen may show a warning the first time.
Choose **More info**, then **Run anyway**. Every release includes `SHA256SUMS.txt` so you can verify your download.

On newer Samsung Galaxy phones, Auto Blocker stops every app that is not from a store. Turn it off under **Settings**,
**Security and privacy**, **Auto Blocker** to install or update Kodo, then turn it back on.

## What you get

**Sixteen courses**, each with 12 sections, 60 units and at least 300 lessons:

Python · JavaScript · TypeScript · HTML & CSS · SQL · Java · C# · C++ · C · Go · Rust · Kotlin · Swift · PHP · Ruby · Bash

That is 960 units and over 4,800 lessons. A course starts from nothing and runs through real programs, data
and algorithms, design, testing, the language in depth, concurrency, the outside world (files, the web, databases)
and two projects built step by step. Every lesson teaches before it asks: a few short cards with a worked
example, then questions on exactly what the cards showed. Each unit ends with a review lesson.

Starting a language, Kodo asks how well you know it. Say you know some and a short check places you at the
right section, so nobody has to sit through `Hello, World` twice.

**Eight kinds of exercise**

| | |
|---|---|
| Multiple choice | Pick the right answer to a concept question |
| Read the code | Predict what a snippet prints |
| Complete the code | Fill the blank with the right token |
| Build the code | Arrange tokens into a working line |
| Match the pairs | Connect terms to their meanings |
| True or false | Quick checks on common misconceptions |
| Find the bug | Tap the line that breaks the program |
| Type the code | Write a short line from memory |

**Everything that keeps you coming back**

- **Learning path**: every section has its own colour, and each unit is a path of lessons with notes and a chest at the end
- **Unlimited hearts**: a wrong answer never locks you out of a lesson
- **A score for every language**: 2 points a unit, up to 120 for a whole course, with a page showing what each milestone covers
- **Several languages at once**: switch from the header on any page; each keeps its own progress, and resetting one leaves the rest alone
- **Badges and achievements**: over 140 badges, five of them per language, and 36 achievements with tiers
- **XP, levels and a daily goal** with a progress ring
- **Streaks** with streak freezes for the days life gets in the way
- **Gems** and a **shop**: streak freezes, double-XP boosts, and outfits for Kodo
- **Daily quests** plus a **monthly challenge**
- **Friends and profiles** (with a free account): pick a username, sign in with it or your email, add friends by username, keep a streak together, send each other gems, pin up to six badges, and share a public profile link
- **Weekly leagues** across ten tiers, from Bit to Yottabyte, with promotion and demotion
- **Achievements** with multiple levels each
- **Legendary lessons**: a harder, typed, three-strikes rerun of any lesson you have finished
- **Jump ahead**: test out of units you already know
- **Practice hub**: mistakes review, mixed unit rewind, and a 60-second speed round
- **Profile** with statistics and a weekly XP chart
- Light and dark themes, sound effects, keyboard shortcuts, reduced-motion support
- **Export and import** of your progress

**And what you do not get:** ads, subscriptions, tracking, or any need for an internet connection
(it only looks for [updates](#updates) when it can).
Your progress stays on your own computer. An account is optional: see [Cloud save](#cloud-save-optional).

| | |
|---|---|
| ![An exercise](docs/05-exercise-1.png) | ![Feedback](docs/06-feedback.png) |
| ![Lesson complete](docs/07-lesson-complete.png) | ![Streak](docs/08-streak.png) |
| ![A score for every language](docs/09-score.png) | ![Switching language](docs/09-languages.png) |
| ![Leagues](docs/09-leagues.png) | ![Shop](docs/09-shop.png) |
| ![Profile](docs/09-profile.png) | ![Dark theme](docs/10-dark-theme.png) |

## Meet Kodo

Kodo is a small orange fox with `</>` markings who is unreasonably happy whenever you get an answer right.
Kodo is drawn entirely in SVG inside the app, so the mascot scales cleanly, changes mood with your answers,
and can wear the outfits you buy in the shop.

## Good to know

- **Leagues are simulated unless you sign in.** Offline, the other learners on your leaderboard are generated on
  your machine and named after computing pioneers. In a build with cloud save switched on, signed-in learners in
  the same league see each other, and simulated learners fill the remaining places.
- **Code is not executed.** Exercises check your answer against a known result; Kodo does not run the
  code you arrange or type. That keeps the app small, safe and fully offline.
- **Shortcuts:** number keys choose an answer, `Enter` checks and continues, `Esc` closes dialogs.

## Updates

Kodo keeps itself up to date. When it starts, and every six hours while it is open, it asks GitHub whether a
newer release exists. That request is the only thing Kodo sends anywhere unless you sign in, and
**Settings → Updates** switches it off.

| Installed as | What happens |
|---|---|
| Windows installer | The new version downloads in the background and installs when you restart or next close Kodo |
| Linux AppImage | The same: the AppImage file is replaced |
| Linux `.deb` | Kodo tells you a new version is out and links to the download |

Downloads are checked against the SHA-512 in the release before anything is installed. Nothing restarts in the
middle of a lesson. Kodo 1.0.0 has no updater, so anyone on it installs a newer version by hand once.

## Cloud save (optional)

Kodo can keep progress online with free accounts, merge it across computers and show real league rivals, using a
Supabase project you control. It is off until `src/js/config.js` is given a project address and its public key.
Backups of that database are posted to a private Discord channel by the BEV bot and controlled from its admin page.
[docs/CLOUD.md](docs/CLOUD.md) has the whole setup, including how to restore a backup.

| | |
|---|---|
| ![Cloud save in Settings](docs/11-cloud-settings.png) | ![Create account](docs/12-create-account.png) |

## Build from source

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/cbevss/kodo.git
cd kodo
npm install
npm start          # run the app
npm test           # validate every course, the game logic, cloud sync and the database schema
npm run dist       # build an installer for the system you are on (output in dist/)
```

`npm run shots` drives the real interface through a full lesson and regenerates the screenshots in `docs/`.
`npm run icon` re-renders the app icon from the mascot.

### Releases

Pushing a tag such as `v1.2.3` runs [`.github/workflows/release.yml`](.github/workflows/release.yml), which
tests the content, builds the Windows installer on Windows and the AppImage and `.deb` on Linux, and attaches
them to a GitHub release with checksums. It also builds and signs the Android app; [docs/ANDROID.md](docs/ANDROID.md) covers
that build and its signing key.

## Project layout

```
main.js, preload.js     Electron shell (sandboxed renderer, no remote content)
src/index.html          Single page
src/styles.css          All styling, dark and light themes
src/js/util.js          Helpers, icons, seeded random numbers
android/                The Android app: one Java class, its page bridge (host.js) and icons
scripts/build-android.js  Packs src/ into a signed APK (npm run dist:android)
site/                   The download site at kodofox.com (static HTML, CSS and one script)
scripts/build-web.js    Builds web-dist/: the site at /, Kodo in the browser at /app/ (deployed by Cloudflare)
src/js/state.js         Hearts, streaks, XP, quests, leagues, achievements, shop, save merging
src/js/config.js        Cloud save settings (empty by default: fully offline)
src/js/cloud.js         Optional accounts, cloud save and real league rivals
supabase/schema.sql     The database tables, security rules and functions
src/js/courses.js       Turns course data into exercises and lesson plans
src/js/lesson.js        The lesson player
src/js/views.js         Every screen
src/js/app.js           Routing, dialogs, events
src/js/mascot.js        Kodo, in SVG
src/content/*.js        One file per language
scripts/validate.js     Content and logic checks (npm test)
scripts/test-*.js       Cloud sync, database schema and backup restore checks (npm test)
scripts/restore-backup.js  Restores a database backup posted to Discord
```

## Adding or improving lessons

Courses are plain data. `src/content/<language>.js` is the course header and `<language>.1.js` to `.12.js` hold
its twelve sections. A lesson is an ordered list of steps: teaching cards and the exercises that follow them.
[docs/AUTHORING.md](docs/AUTHORING.md) has the format and the teaching rules, and
[docs/EXAMPLE_UNIT.js](docs/EXAMPLE_UNIT.js) is a model unit. Edit a file, run `npm test`, and the validator
tells you if anything is inconsistent. Corrections and new units are very welcome; see
[CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Kodo is an independent project and is not affiliated with Duolingo or with the owners of
any programming language it teaches.
