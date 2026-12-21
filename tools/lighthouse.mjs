import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import lighthouse from 'lighthouse';
import desktop from 'lighthouse/core/config/desktop-config.js';

const port = 9238;
const dir = 'audit-results/lighthouse';
await mkdir(dir, { recursive:true });
const browser = await chromium.launch({ args: ['--remote-debugging-port=' + port] });
try {
  const paths = process.argv.slice(2);
  for (const path of paths.length ? paths : ['index.html']) {
    for (const mode of ['mobile', 'desktop']) {
      const { report, lhr } = await lighthouse('http://127.0.0.1:4173/' + (path === 'index.html' ? '' : path),
        { port, output:['html', 'json'], logLevel:'error',
          onlyCategories:['performance','accessibility','best-practices','seo'] },
        mode === 'desktop' ? desktop : undefined);
      const name = dir + '/' + path.replace('.html', '') + '-' + mode;
      await writeFile(name + '.html', report[0]);
      await writeFile(name + '.json', report[1]);
      if (lhr.runtimeError) throw Error(lhr.runtimeError.message);
      console.log(name, Object.values(lhr.categories).map(c => c.title + ' ' + Math.round(c.score*100)).join(', '));
    }
  }
} finally {
  await browser.close();
}
