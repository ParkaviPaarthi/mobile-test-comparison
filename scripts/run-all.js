#!/usr/bin/env node
// Runs each tool N times (no retries), records duration + pass/fail.
//   PLATFORM=android (default) -> results/results.csv
//   PLATFORM=ios               -> results/results-ios.csv
// Other env: RUNS (default 10), TOOLS (comma list), DETOX_CONFIG, RUN_TIMEOUT_S (default 600)
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const RUNS = parseInt(process.env.RUNS || '10', 10);
const PLATFORM = (process.env.PLATFORM || 'android').toLowerCase();
const TIMEOUT_MS = parseInt(process.env.RUN_TIMEOUT_S || '600', 10) * 1000;
const root = path.resolve(__dirname, '..');

const detoxConfig =
  process.env.DETOX_CONFIG || (PLATFORM === 'ios' ? 'ios.sim.release' : 'android.emu.release');

const suites = {
  maestro: {
    cmd: 'maestro',
    args: PLATFORM === 'ios' ? ['--platform', 'ios', 'test', 'maestro/flows'] : ['test', 'maestro/flows'],
    cwd: root,
  },
  appium:  { cmd: 'npx', args: ['wdio', 'run', 'wdio.conf.js'], cwd: path.join(root, 'appium') },
  detox:   { cmd: 'npx', args: ['detox', 'test', '-c', detoxConfig], cwd: path.join(root, 'detox') },
};
const tools = (process.env.TOOLS || Object.keys(suites).join(',')).split(',');

fs.mkdirSync(path.join(root, 'results'), { recursive: true });
const out = path.join(root, 'results', PLATFORM === 'ios' ? 'results-ios.csv' : 'results.csv');
if (!fs.existsSync(out)) fs.writeFileSync(out, 'timestamp,tool,run,passed,duration_s\n');

console.log(`Platform: ${PLATFORM} | runs per tool: ${RUNS} | results file: ${path.basename(out)}`);

for (const tool of tools) {
  const s = suites[tool];
  if (!s) { console.error(`Unknown tool ${tool}`); continue; }
  for (let i = 1; i <= RUNS; i++) {
    const t0 = Date.now();
    const r = spawnSync(s.cmd, s.args, {
      cwd: s.cwd,
      stdio: process.env.CI ? 'inherit' : 'ignore',
      shell: process.platform === 'win32',
      timeout: TIMEOUT_MS,
      killSignal: 'SIGKILL',
    });
    const timedOut = r.error && r.error.code === 'ETIMEDOUT';
    const dur = ((Date.now() - t0) / 1000).toFixed(1);
    const passed = r.status === 0;
    fs.appendFileSync(out, `${new Date().toISOString()},${tool},${i},${passed},${dur}\n`);
    console.log(`${tool} run ${i}/${RUNS}: ${timedOut ? 'TIMEOUT' : passed ? 'PASS' : 'FAIL'} in ${dur}s`);
  }
}
console.log(`\nDone. Results: ${out}\nRun: node scripts/report.js ${path.basename(out)}`);