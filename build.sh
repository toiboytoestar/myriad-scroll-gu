#!/usr/bin/env bash
# Builds build/myriad-scroll-gu.apk on Ubuntu 24.04.
# Set KEYSTORE and KEYSTORE_PASSWORD to sign with your own key (alias "k" unless KEY_ALIAS is set).
set -euo pipefail
cd "$(dirname "$0")"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
rm -rf build && mkdir -p build/obj
if [ -z "${KEYSTORE:-}" ]; then
  echo "No KEYSTORE set: signing with a throwaway debug key"
  KEYSTORE=build/debug.jks KEYSTORE_PASSWORD=android
  keytool -genkeypair -keystore "$KEYSTORE" -storepass "$KEYSTORE_PASSWORD" -alias k -keyalg RSA -keysize 2048 -validity 10000 -dname CN=Debug >/dev/null 2>&1
fi
export KEYSTORE_PASSWORD
aapt package -f -M app/AndroidManifest.xml -S app/res -A app/assets -I "$JAR" -0 arsc \
  --min-sdk-version 29 --target-sdk-version 34 --version-code 5 --version-name 2.2 -F build/unsigned.apk
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d build/obj app/src/MainActivity.java
dalvik-exchange --dex --min-sdk-version=29 --output=build/classes.dex build/obj
(cd build && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f -p 4 build/unsigned.apk build/aligned.apk
apksigner sign --ks "$KEYSTORE" --ks-key-alias "${KEY_ALIAS:-k}" --ks-pass env:KEYSTORE_PASSWORD --out build/myriad-scroll-gu.apk build/aligned.apk
apksigner verify build/myriad-scroll-gu.apk
echo "Built build/myriad-scroll-gu.apk"
