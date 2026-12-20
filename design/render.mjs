// Renders the OG image into public/ (favicons come from the sprite pipeline: npm run sprites). Run via the command in design/README.md.
// Runs from a temp dir next to puppeteer-core, so paths are relative to the working directory (repo root).
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const jobs = [
  { src: 'design/og-image.html', out: 'public/og-image.png', width: 1200, height: 630 },
];

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium-browser', // zenika/alpine-chrome; its CHROME_PATH env is a directory
  args: ['--no-sandbox', '--disable-gpu'],
});
const page = await browser.newPage();
for (const job of jobs) {
  await page.setViewport({ width: job.width, height: job.height, deviceScaleFactor: 1 });
  const file = path.join(root, job.src);
  await page.goto(`file://${file}`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  const png = Buffer.from(await page.screenshot());
  fs.writeFileSync(path.join(root, job.out), png);
  console.log(`${job.out} (${job.width}×${job.height})`);
}
await browser.close();
