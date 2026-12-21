# Anil Kumar · SDET portfolio

[![Playwright](https://github.com/anil843324/personal-portfolio/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/anil843324/personal-portfolio/actions/workflows/playwright.yml)

[Visit the live portfolio](https://anilkumar-tech.netlify.app/)

This repository contains my professional portfolio and the Playwright TypeScript suite I use to check it. The homepage presents my automation projects, experience, skills and education. The Engineering Lab includes three browser-based learning tools.

| Page | Source | Purpose |
| --- | --- | --- |
| Portfolio | [index.html](index.html) | Case studies, career timeline, résumé and contact links |
| DSA & Coding | [compiler.html](compiler.html) | Practice JavaScript and TypeScript, run examples and track completed questions |
| SQL Lab | [sql.html](sql.html) | Study SQL, run practice queries and try mock interviews |
| API Automation | [api-learning.html](api-learning.html) | Read the Playwright API guide and work through examples locally |

## Technology stack

- The frontend uses HTML, CSS, JavaScript, JSON and locally hosted WOFF2 fonts.
- The practice tools use Monaco Editor, TypeScript and SQL.js in the browser.
- Playwright Test runs TypeScript tests in Chromium, Firefox and WebKit. Axe checks accessibility rules and Lighthouse measures the static build.
- Node.js builds and previews the public files. Netlify serves the static site.

## Project structure

| Path | Contents |
| --- | --- |
| `index.html`, `styles.css`, `script.js`, `personal-projects.js` | Homepage and project configuration |
| `compiler.html`, `coding.css`, `dsa-data.json` | Coding workspace and [question data](CODING-PRACTICE.md) |
| `sql*.html`, `sql*.js`, `sql*.css`, `sql*.json` | SQL learning and practice tools |
| `api-learning*` | API reader, guide text and styles |
| `fonts/`, `fonts.css`, `favicon.svg`, `preview.png` | Fonts, licenses, favicon and social preview |
| `robots.txt`, `sitemap.xml` | Crawler settings and public routes |
| `tests/`, `playwright.config.ts` | Browser tests, shared helpers, projects and reporters |
| `.github/workflows/playwright.yml` | GitHub Actions browser tests and report uploads |
| `tools/` | Node scripts for the build, preview server, test summary and Lighthouse |
| `package.json`, `package-lock.json` | npm commands and locked development dependencies |
| `netlify.toml` | Netlify build command and publish directory |

## Install and preview

Use Node.js 24 and npm. From a fresh checkout, run these commands.

```sh
git clone https://github.com/anil843324/personal-portfolio.git
cd personal-portfolio
npm ci
npx playwright install chromium firefox webkit
npm run preview
```

Open [the local preview](http://127.0.0.1:4173/). The preview command builds the site and serves `dist/`. After editing the source, run `npm run build` again and refresh the browser. Stop the preview with Ctrl+C.

The local site needs no API keys or account credentials. The coding editor and SQL engine load dependencies from a public CDN when used. The résumé links use Google Drive. These features and their end-to-end tests require network access.

## Run Playwright

Run the complete suite from the repository root.

```sh
npm test
```

The test command builds the site and starts the local preview automatically if needed. For one browser, a single spec or an interactive debugging session, choose the corresponding command.

```sh
npm test -- --project=chromium
npm test -- --project=firefox
npm test -- --project=webkit
npm test -- tests/portfolio.spec.ts
npm test -- --project=chromium --headed
npm test -- --ui
```

The suite covers navigation, responsive layouts, case studies, contact actions, résumé downloads, lab workflows, metadata, accessibility and unexpected browser errors. It checks layouts from 320px through 1920px.

## GitHub Actions

The [Playwright workflow](https://github.com/anil843324/personal-portfolio/actions/workflows/playwright.yml) runs on pushes to `main` and pull requests targeting `main`. A newer run for the same branch or pull request cancels the previous run.

On Ubuntu, the workflow sets up Node.js 24, caches npm downloads, runs `npm ci`, installs Chromium, Firefox and WebKit with their system dependencies, and runs `npm run build`. Playwright starts its own server at `http://127.0.0.1:4173/` using the checked-out revision's `dist/`. The workflow ignores `PORTFOLIO_URL` and leaves deployment to the existing Netlify integration.

To start a run manually after the workflow is on the default branch, open **Actions → Playwright → Run workflow**. Select the branch to test and choose **Run workflow**. You need write access to the repository.

### View and download CI results

1. Open a run and check **Summary** for totals by browser. Failed tests fail the job.
2. Under **Artifacts**, download `playwright-report-<run-id>-<attempt>` and extract the ZIP. Reports are retained for 14 days, including runs with failed tests.
3. From the repository with dependencies installed, open the extracted report with `npx playwright show-report <extracted-folder>/playwright-report`. Keep its `data/` folder alongside `index.html`.
4. Use `audit-results/results.json` for automated analysis. Open a failed test in the HTML report for its screenshot and trace, or run `npx playwright show-trace <path-to-trace.zip>` using a trace from `test-results/`.

The workflow uploads only the report and diagnostic folders to GitHub Actions. They are excluded from the Netlify build. Review traces before sharing them because they can contain page content and network data.

## Test reports

Run `npm run report` to open the latest Playwright HTML report.

| Local output | Contents |
| --- | --- |
| `playwright-report/index.html` | Test results and attachments |
| `test-results/` | Failure screenshots and diagnostic files |
| `audit-results/results.json` | Machine-readable Playwright results |
| `audit-results/screenshots/` | Mobile and desktop screenshots |
| `audit-results/lighthouse/` | Lighthouse HTML and JSON reports |

To run Lighthouse, start `npm run preview` in one terminal and run this command in a second terminal.

```sh
npm run audit:lh -- index.html compiler.html sql.html api-learning.html
```

See [QA.md](QA.md) for additional test options and manual checks. Generated reports, browser authentication state, logs and local environment files stay out of Git.

## Production build

```sh
npm run build
```

The build recreates `dist/` from the public file list in [tools/build.mjs](tools/build.mjs). Add new website assets to that list when adding them to the project. Edit the source files directly because each build replaces the output directory.

[netlify.toml](netlify.toml) sets the build command to `npm run build` and the publish directory to `dist`. Tests, automation scripts, development dependencies, local configuration and generated reports stay outside the published website.
