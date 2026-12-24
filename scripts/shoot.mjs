import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const BASE = process.env.SIGNAL_URL ?? 'http://127.0.0.1:4173/';
const CHROME =
  process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.resolve('docs/screenshots');
mkdirSync(OUT, { recursive: true });

const ids = [
  'start',
  'neuron',
  'learning',
  'tokens',
  'embeddings',
  'attention',
  'transformer',
  'sampling',
  'training',
  'scale',
  'inference',
  'context',
  'caching',
  'harness',
  'anatomy',
  'takeaways',
];
const requested = process.argv.slice(2).filter((value) => !value.startsWith('--'));
const targets = requested.length ? requested : ids;
const mobile = process.argv.includes('--mobile');
const panels = process.argv.includes('--panels');
const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
});
const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('requestfailed', (request) =>
  errors.push(`requestfailed: ${request.url()} ${request.failure()?.errorText}`),
);

for (const id of targets) {
  await page.goto(`${BASE}#/${id}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(id === 'tokens' ? 1400 : 650);
  const name = `${mobile ? 'mobile' : 'desktop'}-${id}.png`;
  await page.screenshot({ path: path.join(OUT, name), animations: 'disabled' });
  if (panels && id !== 'start') {
    const panel = page.locator('.viz-panel').first();
    await panel.screenshot({
      path: path.join(OUT, `${mobile ? 'mobile' : 'desktop'}-${id}-panel.png`),
      animations: 'disabled',
    });
  }
  if (panels && id === 'start') {
    const board = page.locator('.hero-board').first();
    await board.screenshot({
      path: path.join(OUT, `${mobile ? 'mobile' : 'desktop'}-start-board.png`),
      animations: 'disabled',
    });
  }
  const metrics = await page.evaluate(() => {
    const scroller = document.querySelector('.scene-scroll');
    const scene = document.querySelector('.scene');
    const panel = document.querySelector('.viz-panel');
    const copy = document.querySelector('.scene-copy');
    const rect = (node) => {
      if (!node) return null;
      const r = node.getBoundingClientRect();
      return {
        top: Math.round(r.top),
        bottom: Math.round(r.bottom),
        left: Math.round(r.left),
        right: Math.round(r.right),
        height: Math.round(r.height),
        width: Math.round(r.width),
      };
    };
    return {
      hash: location.hash,
      title: document.title,
      viewport: [innerWidth, innerHeight],
      docOverflowX: document.documentElement.scrollWidth > innerWidth + 1,
      sceneScroll: scroller
        ? [scroller.clientHeight, scroller.scrollHeight]
        : null,
      scene: rect(scene),
      copy: rect(copy),
      panel: rect(panel),
    };
  });
  console.log(name, JSON.stringify(metrics));
}

console.log('ERRORS', JSON.stringify(errors, null, 2));
await browser.close();
