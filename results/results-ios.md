## iOS results (local, simulator)

Same app, same scenarios (login, add to cart + logout, invalid login), run on an **iPhone 15 simulator** with **no retries**.
Each tool was run **3 times** with `PLATFORM=ios npm run compare`. iOS was run **locally only**; CI covers Android.

| Tool | Runs | Pass rate | Avg (s) | Median (s) | Std dev (s) |
|---|---|---|---|---|---|
| Maestro | 3 | 100% | 39.8 | 38.3 | 2.7 |
| Appium | 3 | 100% | 22.1 | 22.1 | 0.2 |
| Detox | 3 | 100% | 26.2 | 26.1 | 0.2 |

**Environment:** macOS [version] · Xcode 26.2 · iPhone 15 simulator, iOS [version] · Appium [version] + XCUITest driver 12.22.8 · Detox [version] · Maestro [version] · React Native [version]

### ⚠️ Read this before comparing anything

- **These numbers are not comparable with the Android table.** Different platform, different simulator, different startup costs. Please don't put the two side by side as a ranking.
- **Appium's server was already running**, as on Android, so its startup is not in its time. Maestro and Detox include their own startup.
- **Total wall-clock time per run**, not time inside the tests.
- **Only 3 runs per tool**, on one simulator and one small app. Treat the numbers as indicative. Maestro's first run (43.6 s) was slower than its next two (38.3 s and 37.6 s), which may be warm-up, but with 3 runs that is an observation, not a conclusion.
- **One-off setup is not in these numbers** (compiling WebDriverAgent for Appium, building Detox's framework cache) [adjust if you kept or discarded a warm-up run].
- **A simulator is not a real device.** Results on physical iPhones could differ.

### What I ran into on iOS

- **Maestro:** `hideKeyboard` failed on iOS ("Couldn't hide the keyboard"). Pressing the Return key on iOS, and keeping `hideKeyboard` on Android, fixed it, so the flows now contain a small platform-specific block. With an Android emulator also connected, Maestro refused to choose a device, so the runner now passes `--platform ios`.
- **Appium:** the WebdriverIO Appium service failed to start its own server (connection refused on a random port). Starting Appium separately and pointing the tests at it fixed that, and a leftover Appium process had to be stopped first when the port was in use. The first iOS run also compiled WebDriverAgent, which takes a while.
- **Detox:** [add anything you hit, for example applesimutils, the framework cache, or "worked without changes"].
- **Bundle id:** the iOS project already used `com.mobilecompare.app`, so the same app id worked in all three tools.

### Takeaways

[Add 2 or 3 sentences in your own words about what stood out on iOS, such as which tool was easiest to get running, which needed the most platform-specific changes, and whether the ranking differed from Android. Base it on what you saw, not on the timings alone.]
