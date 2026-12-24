#!/bin/bash
# Builds the Android app with Ubuntu's own packages: aapt apksigner dalvik-exchange zipalign libandroid-23-java android-sdk-platform-23 android-framework-res
# Set KEY (keystore file) and KEY_PASS to sign it. Put a seed.json beside this file to make a private copy with your own data inside.
set -eo pipefail; cd "$(dirname "$0")"; unset JAVA_TOOL_OPTIONS
RES=/usr/share/android-framework-res/framework-res.apk; SDK=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf out; mkdir -p out/{gen,classes,assets}; cp ../out/app.html out/assets/; cp -r ../out/read out/assets/; [ -n "$SEED" ] && cp "$SEED" out/assets/seed.json
aapt package -f -m -J out/gen -M AndroidManifest.xml -S res -A out/assets -I $RES -F out/raw.apk
javac -nowarn -source 8 -target 8 -bootclasspath $SDK -d out/classes $(find src out/gen -name '*.java') 2> out/javac.txt || { cat out/javac.txt; exit 1; }
dalvik-exchange --dex --min-sdk-version=26 --output=out/classes.dex out/classes
(cd out && aapt add raw.apk classes.dex > /dev/null); zipalign -f 4 out/raw.apk out/aligned.apk
[ -z "$KEY" ] && { echo "No key: out/aligned.apk is unsigned"; exit 0; }
apksigner sign --ks "$KEY" --ks-pass env:KEY_PASS --out out/TrackMeManny.apk out/aligned.apk; apksigner verify out/TrackMeManny.apk && ls -l out/TrackMeManny.apk
