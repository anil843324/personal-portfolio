# Portfolio checks

Use Node.js 24 and a current npm. From the repository root, install the locked development tools and browser binaries once.

```sh
npm ci
npx playwright install chromium firefox webkit
```

## Run the tests

```sh
npm test
npm run report
```

The test command builds the public files in `dist/` and starts a loopback preview on port 4173 when needed. Use a clean build directory for a release. Use `npm test -- --project=firefox` for one browser. Set `PORTFOLIO_URL` to an authorised preview base URL with a trailing slash to exercise a separate environment. The metadata assertions still check the public canonical domain.

The tests use isolated browser contexts. Clipboard writes are intercepted for the success and permission-denied paths. The résumé test uses real downloads from the site's configured Google Drive file and compares the two PDFs in memory. Practice tests use live editor and SQL dependencies. Allow outbound HTTPS access to those hosts. A network failure is a test failure.

The HTML report lives at `playwright-report/index.html`. JSON results, axe attachments and screenshots are available in the report or under `audit-results/`. Screenshots of failed tests are also saved under `test-results/`. Reruns replace prior results. Keep these folders out of public hosting.

## Measure the static build

Start the preview in one terminal.

```sh
npm run preview
```

In a second terminal, run Lighthouse with the machine otherwise idle.

```sh
npm run audit:lh -- index.html compiler.html sql.html api-learning.html
```

The runner launches headless Chromium, measures mobile and desktop independently and writes HTML and JSON files in `audit-results/lighthouse/`. Omit the filenames to measure the homepage alone. The preview serves the static build locally. Hosting headers, third-party availability, cache behaviour and real-user timings can differ.

## Manual release checks

- Review the linked résumé and confirm which contact details should be publicly downloadable.
- Open the LinkedIn destination in a normal browser. Confirm social sharing after the site owner authorises publication.
- Check keyboard focus, screen-reader announcements, zoom and touch behaviour on real devices. Automated accessibility rules only cover part of WCAG.
- Confirm the hosting configuration serves only the public build and that each canonical route resolves without redirects to another canonical URL.
