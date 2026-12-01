#!/bin/sh
# Builds mobile/motif.apk. Needs Node 22+, JDK 21 and the Android SDK (GitHub's Ubuntu runners have the SDK).
# For the version with accounts, set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY first, as for tools/standalone.sh.
# BUILD_NUMBER (optional) must go up with each build you want to install over an older one.
set -e
cd "$(dirname "$0")/.."
sh tools/standalone.sh
cd mobile
npm install --no-audit --no-fund
node prepare.js
# The Android project is generated fresh every time, then Motif's icons and colors are laid over it.
rm -rf android
npx cap add android
find android/app/src/main/res -name splash.png -delete
cp -R res/. android/app/src/main/res/
n="${BUILD_NUMBER:-1}"
sed -i "s/versionCode 1$/versionCode $n/; s/versionName \"1.0\"/versionName \"1.0.$n\"/" android/app/build.gradle
grep -q "versionCode $n$" android/app/build.gradle || { echo "Could not set the version number" >&2; exit 1; }
cd android
chmod +x gradlew
./gradlew --no-daemon assembleDebug
cp app/build/outputs/apk/debug/app-debug.apk ../motif.apk
echo "Wrote mobile/motif.apk"
