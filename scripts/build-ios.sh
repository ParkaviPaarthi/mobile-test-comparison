#!/usr/bin/env bash
# Builds a Release iOS *simulator* app and copies it to apps/ios.app (used by all three tools).
# First build compiles React Native from source and can take 10-20 minutes.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
EXPECTED_ID="${IOS_BUNDLE_ID:-com.mobilecompare.app}"
WORKSPACE="${IOS_WORKSPACE:-MobileCompare.xcworkspace}"
SCHEME="${IOS_SCHEME:-MobileCompare}"

cd "$ROOT/MobileCompare/ios"

echo "== Installing pods =="
if [ -f ../Gemfile ]; then
  bundle install >/dev/null 2>&1 || true
  bundle exec pod install
else
  pod install
fi

[ -d "$WORKSPACE" ] || { echo "Workspace $WORKSPACE not found. Found:"; ls -d *.xcworkspace; exit 1; }

echo "== Building (Release, iOS Simulator) =="
xcodebuild -quiet \
  -workspace "$WORKSPACE" -scheme "$SCHEME" \
  -configuration Release -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath build \
  CODE_SIGNING_ALLOWED=NO \
  build

APP_SRC="$(ls -d build/Build/Products/Release-iphonesimulator/*.app | head -1)"
[ -n "$APP_SRC" ] || { echo "No .app produced"; exit 1; }

mkdir -p "$ROOT/apps"
rm -rf "$ROOT/apps/ios.app"
cp -R "$APP_SRC" "$ROOT/apps/ios.app"

ACTUAL_ID="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$ROOT/apps/ios.app/Info.plist")"
echo
echo "Built: apps/ios.app"
echo "Bundle id in the built app: $ACTUAL_ID"
if [ "$ACTUAL_ID" != "$EXPECTED_ID" ]; then
  cat <<MSG

WARNING: the bundle id is '$ACTUAL_ID' but the test files use '$EXPECTED_ID'.
Either change it in Xcode (open MobileCompare/ios/$WORKSPACE > target MobileCompare >
Signing & Capabilities > Bundle Identifier) and rebuild, or tell me and I will update the tests.
MSG
fi
