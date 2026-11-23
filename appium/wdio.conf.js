const path = require('path');

const platform = (process.env.PLATFORM || 'android').toLowerCase();
// APPIUM_EXTERNAL=1 -> connect to an Appium server you started yourself (npx appium, port 4723)
const external = !!process.env.APPIUM_EXTERNAL;

const caps = platform === 'ios'
  ? {
      platformName: 'iOS',
      'appium:automationName': 'XCUITest',
      'appium:deviceName': process.env.IOS_DEVICE || 'iPhone 15',
      'appium:udid': process.env.IOS_UDID,            // pins the exact simulator
      'appium:app': path.resolve(__dirname, '../apps/ios.app'),
      'appium:noReset': false,
      'appium:wdaLaunchTimeout': 240000,              // first run compiles WebDriverAgent
    }
  : {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE || 'Pixel_6a',
      'appium:app': path.resolve(__dirname, '../apps/android.apk'),
      'appium:noReset': false,
    };

exports.config = {
  runner: 'local',
  specs: ['./tests/**/*.js'],
  maxInstances: 1,
  capabilities: [caps],

  // External server: connect to 127.0.0.1:4723. Otherwise let the WDIO service start Appium.
  ...(external ? { hostname: '127.0.0.1', port: 4723, path: '/' } : {}),
  services: external ? [] : ['appium'],

  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: { timeout: 180000 },
  waitforTimeout: 10000,
  specFileRetries: 0,   // NO retries: needed for honest flakiness numbers
  logLevel: 'warn',
};