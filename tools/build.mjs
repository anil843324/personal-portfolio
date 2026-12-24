import { copyFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');

// Publish only the files used by the website.
const files = [
  'index.html', 'compiler.html', 'sql.html', 'api-learning.html',
  'styles.css', 'fonts.css', 'coding.css', 'sql.css', 'sql-interactions.css',
  'sql-practice-readability.css', 'api-learning.css',
  'script.js', 'personal-projects.js', 'api-learning.js', 'api-learning-content.js',
  'coding.js', 'coding-progress.js', 'coding-views.js', 'coding-editor.js', 'coding-runner.js', 'coding-art.js',
  'sql.js', 'sql-db.js', 'sql-progress.js', 'sql-views.js', 'sql-workspace.js', 'sql-reader.js',
  'dsa-data.json', 'sql-data.json', 'sql-module-six.json',
  'robots.txt', 'sitemap.xml', 'favicon.svg', 'preview.png',
  'fonts/dm-sans.woff2', 'fonts/dm-sans-LICENSE.txt',
  'fonts/dm-serif-display.woff2', 'fonts/dm-serif-display-italic.woff2',
  'fonts/dm-serif-display-LICENSE.txt',
  'fonts/jetbrains-mono.woff2', 'fonts/jetbrains-mono-LICENSE.txt'
];

// Always rebuild this generated directory so stale files cannot be published.
await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'fonts'), { recursive: true });
await Promise.all(files.map(file => copyFile(join(root, file), join(output, file))));
console.log('Copied', files.length, 'public files to dist/');
