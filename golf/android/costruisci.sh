#!/bin/bash
# Costruisce GolfPop.apk. Serve: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk-headless
# Uso: android/costruisci.sh CHIAVE.jks uscita.apk   (password della chiave in GOLFPOP_PASS). La stessa chiave serve per ogni aggiornamento.
set -e
K=$(realpath "$1"); U=$(realpath -m "$2"); cd "$(dirname "$0")"; B=$(mktemp -d); J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
mkdir -p $B/assets/gioco/lib $B/gen $B/cl
cp ../*.js ../stile.css font/* $B/assets/gioco/; cp ../../lib/three.module.min.js ../../lib/three-LICENSE.txt $B/assets/gioco/lib/ 
sed -e 's#\.\./lib/#./lib/#' -e 's#<link rel="preconnect".*rel="stylesheet" href="https://fonts[^>]*>#<link rel="stylesheet" href="font.css">#' ../index.html > $B/assets/gioco/index.html
! grep -q 'googleapis' $B/assets/gioco/index.html
aapt package -f -M AndroidManifest.xml -S res -A $B/assets -I $J -J $B/gen -F $B/a.apk
javac -nowarn -source 8 -target 8 -bootclasspath $J -d $B/cl $(find java $B/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$B/classes.dex $B/cl
(cd $B && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 $B/a.apk $B/b.apk
apksigner sign --ks "$K" --ks-pass env:GOLFPOP_PASS --out "$U" $B/b.apk
apksigner verify --min-sdk-version 24 "$U" && ls -la "$U"; rm -rf $B
