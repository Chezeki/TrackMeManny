# TrackMeManny

An expense tracker for Android and Windows, made for Philippine pesos. No account and no server.

**This repo is public.** Everything here can be read by anyone, including old versions and commit messages.

If the code and this file disagree, the code wins. Fix this file in the same commit.

## Before you start
- `git fetch`, then look at every branch and its date.
- Work on your own branch. Never force-push or tidy up a branch you didn't make.

## Build and test
Needs Node, `mono-devel` and Ubuntu's packages: `aapt apksigner dalvik-exchange zipalign libandroid-23-java android-sdk-platform-23 android-framework-res`.

```
node test/core.test.js    # the money logic, in seconds
node test/files.test.js   # messy sheets, odd backups, and files piled onto each other
node test/break.test.js   # bugs found by trying to break it: typing, bills on two devices
node test/trash.test.js   # recently deleted: bringing back, cleaning, wrong clocks, and a sync with 1.5.3 (needs its tag)
node build.js             # out/index.html is the clickable draft, out/app.html is the real app
python3 test/screens.py   # run build.js first. A pretend phone and PC whose files, clock and other device go wrong (needs playwright)
python3 test/forms.py     # run build.js first. Forms filled in odd ways, on the same pretend phone. Can run beside screens.py
python3 test/more.py      # run build.js first. Closing forms halfway and fixing old mistakes. Can run beside the other two
android/build.sh          # run build.js first. Makes an unsigned apk
windows/build.sh          # run build.js first
```

- The draft can be opened in a browser to try the screens. The real apps are opened on a test phone and real Windows by GitHub. Say so if you couldn't test something.
- Android is plain Java 8, with no Gradle, Kotlin or Compose. Windows is C# compiled by Mono against .NET Framework 4.7.2.

## Where things are
| Place | What's there |
|---|---|
| `app/core.js` | The money logic. No screens and no device calls, so it can be tested alone. Keep it that way |
| `app/ui.js`, `ui.css` | All the screens |
| `app/host.js` | The only line between the screens and the device |
| `app/read.js`, `read/` | Reads receipts on the device, with no internet |
| `app/sample.js` | Made-up records for the draft. The real app never includes them |
| `android/`, `windows/` | Files, sync, reminders and the lock |
| `docs/` | The public download page |

## Never break these
- **Records survive every update.** Keep the package name `ph.trackmemanny.app`, the signing key and `%APPDATA%\TrackMeManny`. When the shape of a record changes, old records must still open. Test with old data.
- **Amounts are whole centavos.** Never use decimals for money.
- **Every record has an `id` and a changed time `u`.** Sync keeps the newest change. Deleted records stay as `{del:1}`, or they come back from the other device.
- **Deleted contents live only under `was`** in the marker, for 30 days, so nothing that adds up or exports can count them. Cleaning blanks them with `u` + 1 exactly, so two devices agree and a record brought back wins. Delete through `put` or `C.binned`, and look for photos with `C.photos`, never only in live records.
- **Link twins.** `android/.../Link.java` and `windows/Link.cs` must speak exactly the same way. Castra and Castra Shard use the same kind of messages too.
- **Remembered answers.** `C.fast` makes the slow sums remember their answer until a record changes. After changing `S` by hand, call `C.touch(S)`. Copy a list from `C.months`, `C.ranked` or `C.cats` before sorting or adding to it.
- **Castra has a copy of `core.js`**, as `app/trackmemanny.js`. If the money logic changes, say that the copy needs updating.
- **Nothing leaves the devices.** No accounts, tracking or outside addresses.

## Before every push
- No real names, amounts, records, receipts, backups or keys, not even in tests, `sample.js` or commit messages. Invent them.
- Never build with `SEED` set for anything that goes to GitHub. That puts real records inside the app.

## Releasing
Pushing to `main` with a new version releases it to everyone who has the app. So:
1. New looks are shown as a picture or draft first.
2. **Never push to `main` without a clear yes from the owner for that release.**
3. Raise the version in `android/AndroidManifest.xml` (`versionCode` too) and in `windows/App.cs`.
4. Add a `## x.y.z` section to `CHANGELOG.md` in plain words. It becomes the release notes.

## Writing
Plain, short and friendly, with no technical words on screen. "Made by BISCT. CO., founded by Chezeki" stays on the app's page.
