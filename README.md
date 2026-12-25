<img src="brand/logo.svg" width="110" alt="TrackMeManny logo, a pug with a peso tag">

# TrackMeManny

A personal expense tracker for Android and Windows. Green and white like a spreadsheet, made for Philippine pesos.

- Type an expense like a text: `150 lunch gcash`
- An allowance split by day, wallets and banks (not linked), bills, utang, pots, savings goals
- Your phone and PC sync directly over your own Wi-Fi, encrypted with a private code. No account, no server.

## Install
The easy way is the [download page](https://chezeki.github.io/TrackMeManny/), with every step. Or get the newest files from [Releases](../../releases/latest).
- **Android 8 or newer:** `TrackMeManny.apk`. For automatic updates, add this page to [Obtainium](https://github.com/ImranR98/Obtainium).
- **Windows 10 or 11 (64-bit):** `TrackMeManny.exe`. Windows doesn't know this app yet, so it may ask you to choose **More info**, then **Run anyway**.

## Where things are
| Folder | What's in it |
|---|---|
| `app/` | The screens and the money logic, shared by both apps. `core.js` has no screens in it and is tested by `test/`. `sample.js` is made-up data for the clickable draft. |
| `android/` | The Android shell: files, sync, reminders, lock |
| `windows/` | The Windows shell. `lib/` holds Microsoft's WebView2 files, under their own license. |
| `brand/` | Logo and font. The font is Instrument Sans with a peso sign added, under the SIL Open Font License. |

Build with `node build.js`, then `android/build.sh` or `windows/build.sh`.

## Privacy
Records stay on your devices. Never add a backup, a signing key, or an app built with your own data to this repository. `.gitignore` blocks the usual names.

## Later
`hubFeed()` in `app/core.js` makes a small read-only summary (safe to spend, bills due) that Castra, another BISCT. CO. app, shows on the PC. The phone sends it over your own Wi-Fi, and only after you type Castra's code.

## Releasing
Raise the version in `android/AndroidManifest.xml` and `windows/App.cs`, add a section to `CHANGELOG.md`, and push to `main`. GitHub tests it, opens it on Windows and Android, then signs and releases it.

---
Made by **BISCT. CO.**, founded by Chezeki. A small hobby, not an official company.
