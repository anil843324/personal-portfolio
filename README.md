# Anil Kumar · SDET portfolio

[Visit the live portfolio](https://anilkumar-tech.netlify.app/)

My portfolio presents my automation projects, experience, skills and education. The Engineering Lab includes three browser-based learning tools.

| Page | Source | Purpose |
| --- | --- | --- |
| Portfolio | [index.html](index.html) | Case studies, career timeline, résumé and contact links |
| DSA & Coding | [compiler.html](compiler.html) | Practice JavaScript and TypeScript, run examples and track completed questions |
| SQL Lab | [sql.html](sql.html) | Study SQL, run practice queries and try mock interviews |
| API Automation | [api-learning.html](api-learning.html) | Read the Playwright API guide and work through examples locally |

## Local preview

Run `npm run preview` with Node.js 24 and npm. The site builds without installing any packages. Open [the local preview](http://127.0.0.1:4173/) and stop it with Ctrl+C. After editing the source files, run `npm run build` in a second terminal and refresh the page.

The coding editor loads Monaco and TypeScript from a CDN. The SQL lab loads SQL.js from a CDN. These features and the Google Drive résumé links need internet access.

## Editing the portfolio

- Update the homepage in `index.html`, `styles.css` and `script.js`. Configure personal projects in `personal-projects.js`.
- Edit coding questions in [dsa-data.json](dsa-data.json) under `easy`, `medium` or `hard`. Each example has `input` and `output` strings. Use `\n` for line breaks. **Check examples** runs `solve(input)` against the displayed examples.
- Edit SQL lessons in [sql-data.json](sql-data.json) and [sql-module-six.json](sql-module-six.json). The API guide uses [api-learning-content.js](api-learning-content.js).

## Production build

[Netlify](netlify.toml) runs `npm run build` and publishes `dist/`. Each build replaces that folder. Add new public assets to the file list in [tools/build.mjs](tools/build.mjs).
