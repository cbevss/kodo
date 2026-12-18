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
