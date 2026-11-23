#!/usr/bin/env bash
# Read-only checks for the iOS toolchain. Run from anywhere; prints what is missing.
cd "$(dirname "$0")/.."
MISSING=0
ok()  { printf '  ✔ %s\n' "$1"; }
bad() { printf '  ✘ %s\n' "$1"; MISSING=1; }

echo "== iOS prerequisites =="
if xcode-select -p >/dev/null 2>&1; then ok "Developer dir: $(xcode-select -p)"; else bad "Xcode command line tools (run: xcode-select --install)"; fi
if command -v xcodebuild >/dev/null 2>&1; then ok "$(xcodebuild -version 2>/dev/null | head -1)"; else bad "xcodebuild not found (install Xcode from the App Store)"; fi
if command -v bundle >/dev/null 2>&1 || command -v pod >/dev/null 2>&1; then ok "CocoaPods / bundler present"; else bad "CocoaPods (brew install cocoapods)"; fi
if command -v applesimutils >/dev/null 2>&1; then ok "applesimutils (needed by Detox)"; else bad "applesimutils (run: brew tap wix/brew && brew install applesimutils)"; fi
if [ -d MobileCompare/ios ]; then ok "MobileCompare/ios exists"; else bad "MobileCompare/ios missing (run scripts/setup-app.sh first)"; fi

echo
echo "Available iPhone simulators:"
xcrun simctl list devices available 2>/dev/null | grep -i iphone | head -10 || bad "no iPhone simulators found (Xcode > Settings > Components)"

echo
echo "Bundle id(s) set in the Xcode project:"
grep -h PRODUCT_BUNDLE_IDENTIFIER MobileCompare/ios/*.xcodeproj/project.pbxproj 2>/dev/null | sort -u

echo
if [ "$MISSING" -eq 0 ]; then echo "All checks passed."; else echo "Fix the ✘ items first."; fi
