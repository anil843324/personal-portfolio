import { existsSync, readFileSync } from 'node:fs';

const reportPath = 'audit-results/results.json';
console.log('## Playwright results\n');
if (!existsSync(reportPath)) {
  console.log('Playwright did not produce a JSON report. Check the test step logs.');
  process.exit(1);
}

const { suites, stats, errors } = JSON.parse(readFileSync(reportPath, 'utf8'));
const browsers = new Map();

function collect(suite) {
  for (const spec of suite.specs) {
    for (const { projectName, status } of spec.tests) {
      if (!browsers.has(projectName)) {
        browsers.set(projectName, { expected: 0, unexpected: 0, flaky: 0, skipped: 0 });
      }
      browsers.get(projectName)[status]++;
    }
  }
  for (const child of suite.suites ?? []) collect(child);
}

function row(label, { expected, unexpected, flaky, skipped }) {
  const total = expected + unexpected + flaky + skipped;
  console.log(`| ${label} | ${total} | ${expected} | ${unexpected} | ${flaky} | ${skipped} |`);
}

suites.forEach(collect);
console.log('| Browser | Total | Passed | Failed | Flaky | Skipped |');
console.log('| --- | ---: | ---: | ---: | ---: | ---: |');
for (const [browser, counts] of browsers) row(browser, counts);
row('**All browsers**', stats);
console.log(`\nRun time was ${(stats.duration / 1000).toFixed(1)} seconds.`);
if (errors.length) console.log(`\nPlaywright also reported ${errors.length} run-level error(s). See the test logs.`);
