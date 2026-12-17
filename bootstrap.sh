#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
name="$(sed -n 's/^name: //p' pubspec.yaml)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
flutter create --project-name "$name" --org com.portfolio --platforms=android,ios,web "$tmp/app"
for dir in android ios web; do if [ ! -d "$dir" ]; then cp -R "$tmp/app/$dir" .; fi; done
python3 - <<'INNER'
from pathlib import Path
p=Path('android/app/src/main/AndroidManifest.xml')
s=p.read_text()
if 'android.permission.INTERNET' not in s:
 s=s.replace('<application','<uses-permission android:name="android.permission.INTERNET" />\n    <application',1)
if 'android:usesCleartextTraffic' not in s:
 s=s.replace('<application','<application android:usesCleartextTraffic="true"',1)
p.write_text(s)
p=Path('ios/Runner/Info.plist')
s=p.read_text()
if 'NSPhotoLibraryUsageDescription' not in s:s=s.replace('</dict>\n</plist>','<key>NSPhotoLibraryUsageDescription</key><string>Attach an image for analysis.</string>\n<key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>\n</dict>\n</plist>')
p.write_text(s)
INNER
flutter pub get
