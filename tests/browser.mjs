import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { books } from '../books.js';

const require = createRequire(import.meta.url);
const { chromium, devices, webkit } = require(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const base = new URL(process.env.TEST_URL || 'http://127.0.0.1:3000/');
const engine = process.env.TEST_ENGINE || 'chromium';
const live = process.env.TEST_LIVE === '1';
// WebKit's screenshot driver injects an inline stylesheet that CSP blocks.
const artifacts = engine === 'chromium' ? process.env.TEST_ARTIFACTS : undefined;
const mobile = { ...devices['iPhone 13'], deviceScaleFactor: 1, locale: 'ja-JP' };
delete mobile.defaultBrowserType;

const browser = await (engine === 'webkit' ? webkit : chromium).launch(engine === 'webkit' ? {} : {
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--no-sandbox'],
});

const errors = [];
function audit(page) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && new URL(page.url()).pathname.startsWith(base.pathname) && new URL(page.url()).host === base.host) {
      errors.push(message.text());
    }
  });
}

async function start(context) {
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  audit(page);
  await page.goto(base.href, { waitUntil: 'domcontentloaded' });
  await page.locator('.spine').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

function spine(page, id) {
  return page.locator(`[data-book="${id}"]`);
}

async function settled(page) {
  await page.waitForFunction(() => !document.querySelector('.flight'));
}

async function selectBook(page, id, tap = false) {
  if (tap) await spine(page, id).tap();
  else await spine(page, id).click();
  await page.locator('#details[open]').waitFor();
  await settled(page);
}

async function returnBook(page) {
  await page.locator('#return-book').click();
  await page.locator('#details').waitFor({ state: 'hidden' });
}

async function settings(page) {
  await page.locator('#top-settings').click();
  await page.locator('#settings[open]').waitFor();
}

async function titles(page) {
  return page.locator('.spine').evaluateAll(nodes => nodes.map(node => node.dataset.book));
}

async function moveWithTouch(context, page) {
  const cdp = await context.newCDPSession(page);
  const from = await spine(page, 'image-deck').boundingBox();
  const to = await spine(page, 'dinner').boundingBox();
  const x = from.x + from.width * .5;
  const y = from.y + from.height * .5;
  const targetX = to.x + to.width * .5;
  const targetY = to.y + to.height * .5;
  const dispatch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
  });
  await dispatch('touchStart', x, y);
  await page.locator('.drag-proxy').waitFor();
  for (let index = 1; index <= 6; index++) {
    await dispatch('touchMove', x + (targetX - x) * index / 6, y + (targetY - y) * index / 6);
  }
  await dispatch('touchEnd');
  await page.locator('.drag-proxy').waitFor({ state: 'hidden' });
  assert.deepEqual((await titles(page)).slice(0, 3), ['money', 'dinner', 'image-deck']);
  await cdp.detach();
}

async function checkSurface() {
  const ctx = await browser.newContext(mobile);
  const page = await start(ctx);
  assert.equal(await page.locator('.shelf-set').count(), 2);
  assert.deepEqual(await titles(page), books.map(book => book.id));
  assert.equal(await page.locator('.books').first().locator('.spine').count(), 5);
  assert.equal(await page.locator('.spine-bookplate img').count(), books.filter(book => book.appIcon).length);
  await page.locator('.spine-bookplate img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
  for (const book of books) {
    await selectBook(page, book.id, true);
    assert.equal(await page.locator('#detail-title').innerText(), book.title);
    assert.equal(await page.locator('.detail-copy > p').first().innerText(), book.description);
    await page.locator('.screen-thumb img').evaluateAll(async images => {
      await Promise.all(images.map(image => image.decode()));
    });
    await page.locator('[data-screen="0"]').click();
    await page.locator('#preview[open] img').evaluate(image => image.decode());
    await page.keyboard.press('Escape');
    await page.locator('#preview').waitFor({ state: 'hidden' });
    await returnBook(page);
    assert.equal(await spine(page, book.id).evaluate(el => el === document.activeElement), true);
  }

  await page.locator('#top-search').tap();
  await page.locator('#query').fill('がちゃ');
  assert.deepEqual(await titles(page), ['gacha']);
  await page.locator('#query').fill('xxxxxxxxzzz');
  assert.equal(await page.locator('.empty').isVisible(), true);
  await page.locator('#top-search').tap();

  await selectBook(page, 'island');
  await page.locator('#favorite-book').tap();
  await returnBook(page);
  await page.locator('[data-tab="favorites"]').tap();
  assert.deepEqual(await titles(page), ['island']);
  await page.reload();
  assert.deepEqual(await titles(page), ['island']);
  await page.locator('[data-tab="all"]').tap();
  assert.equal(await spine(page, 'island').locator('.bookmark').count(), 1);

  await settings(page);
  await page.locator('#category').selectOption('学び');
  await page.locator('#close-settings').tap();
  assert.deepEqual(await titles(page), ['lammy']);
  await settings(page);
  await page.locator('#category').selectOption('all');
  await page.locator('#sort').selectOption('title');
  assert.notDeepEqual(await titles(page), books.map(book => book.id));
  await page.locator('#sort').selectOption('custom');
  await page.locator('#sound').check();
  await page.locator('#motion').uncheck();
  await page.locator('#close-settings').tap();
  await page.reload();
  await settings(page);
  assert.equal(await page.locator('#sound').isChecked(), true);
  assert.equal(await page.locator('#motion').isChecked(), false);
  await page.locator('#sound').uncheck();
  await page.locator('#close-settings').tap();

  if (engine === 'chromium') await moveWithTouch(ctx, page);
  await settings(page);
  await page.locator('#edit-order').tap();
  const before = await titles(page);
  await page.locator(`[data-slot="${before[0]}"] [data-move="1"]`).click();
  assert.equal((await titles(page))[1], before[0]);
  await page.locator('#footer-settings').click();
  await page.reload();
  assert.equal((await titles(page))[1], before[0]);

  await selectBook(page, 'lammy');
  await returnBook(page);
  await page.goForward({ waitUntil: 'commit' });
  await page.locator('#details[open]').waitFor();
  await returnBook(page);
  console.log('PASS select/preview all 10, focus return, search, favorite, category, settings, reorder, back/forward');
  await ctx.close();
}

async function checkLaunches() {
  for (let index = 0; index < books.length; index += 2) {
    await Promise.all(books.slice(index, index + 2).map(async (book, offset) => {
      const ctx = await browser.newContext({ ...mobile, reducedMotion: 'reduce' });
      try {
        if (!live) {
          await ctx.route(book.url, route => route.fulfill({ contentType: 'text/plain', body: book.id }));
        }
        const page = await start(ctx);
        await selectBook(page, book.id);
        const destination = page.waitForResponse(response => response.url() === book.url && response.request().isNavigationRequest());
        await page.locator(offset ? '#cover' : '#launch-book').click();
        const response = await destination;
        assert.equal(response.ok(), true, `${book.title}: ${response.status()}`);
        await page.waitForURL(book.url, { waitUntil: 'domcontentloaded' });
        assert.equal(ctx.pages().length, 1);
        assert.notEqual(await page.title(), live ? '' : 'My Library');
        await page.goBack({ waitUntil: 'domcontentloaded' });
        await page.locator('#details[open]').waitFor();
        assert.equal(await page.locator('#detail-title').innerText(), book.title);
        assert.equal(await page.locator('.flight, .paper-screen').count(), 0);
        await returnBook(page);
        await page.locator('[data-tab="recent"]').click();
        assert.deepEqual(await titles(page), [book.id]);
        console.log(`PASS launch/restore ${book.title} (${response.status()}${live ? '' : ', local navigation fixture'})`);
      } finally {
        await ctx.close();
      }
    }));
  }
}

async function checkWebKitCache() {
  // WPE's emulated offline mode can reject reload before the worker handles it.
  // Stop serving the page and navigate normally to exercise the real cache path.
  const root = new URL('../', import.meta.url);
  const mime = {
    html: 'text/html', js: 'text/javascript', css: 'text/css', webmanifest: 'application/manifest+json',
    webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png',
  };
  const server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const file = pathname === '/book/' ? 'index.html' : pathname.slice('/book/'.length);
    if (!pathname.startsWith('/book/') || !/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*\.[a-z0-9]+$/.test(file)) {
      response.writeHead(404).end();
      return;
    }
    try {
      const content = await readFile(new URL(file, root));
      response.writeHead(200, { 'Content-Type': mime[file.split('.').at(-1)] || 'application/octet-stream' }).end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
  const ctx = await browser.newContext({ ...mobile, reducedMotion: 'reduce' });
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = `http://127.0.0.1:${server.address().port}/book/`;
    const initial = await ctx.newPage();
    await initial.goto(url, { waitUntil: 'domcontentloaded' });
    await initial.waitForFunction(() => navigator.serviceWorker.controller);
    await new Promise(resolve => server.close(resolve));
    for (const page of [initial, await ctx.newPage()]) {
      const response = await page.goto(url, { waitUntil: 'commit' });
      assert.equal(response.status(), 200);
      await page.locator('.spine').first().waitFor();
      assert.equal(await page.locator('.spine').count(), books.length);
      await selectBook(page, 'lammy', true);
      await page.locator('.screen-thumb img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    }
    console.log('PASS WebKit offline shelf and screenshots in an existing and a new tab after server shutdown');
  } finally {
    await ctx.close();
    server.close();
  }
}

async function checkOffline() {
  if (engine === 'webkit') return checkWebKitCache();
  const ctx = await browser.newContext({ ...mobile, reducedMotion: 'reduce' });
  try {
    const page = await start(ctx);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 });
    await ctx.setOffline(true);
    await page.reload();
    assert.equal(await page.locator('.spine').count(), books.length);
    await selectBook(page, 'gacha');
    await page.locator('.screen-thumb img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    assert.equal(await page.locator('#launch-book').isDisabled(), true);
    assert.equal(await page.locator('#launch-hint').isVisible(), true);
    console.log('PASS offline shelf, fonts, cover, actual screenshot and status');
  } finally {
    await ctx.close();
  }
}

async function checkSpineHandoff(page, id) {
  const coverTitle = page.locator('#cover .cover-title');
  const { before, after } = await spine(page, id).evaluate(button => {
    function textBounds(title) {
      const range = document.createRange();
      range.selectNodeContents(title);
      const { x, y, width, height } = range.getBoundingClientRect();
      return [x, y, width, height];
    }
    const before = textBounds(button.querySelector('.spine-title'));
    button.click();
    const flight = document.querySelector('.flight');
    for (const animation of flight.getAnimations({ subtree: true })) animation.currentTime = 0;
    const after = textBounds(flight.querySelector('.spine-title'));
    return { before, after };
  });
  assert(before.every((value, index) => Math.abs(value - after[index]) <= .25), `${id}: ${JSON.stringify([before, after])}`);
  const title = await coverTitle.elementHandle();
  await settled(page);
  assert.equal(await coverTitle.evaluate((current, original) => current === original, title), true);
  await title.dispose();
  await returnBook(page);
}

async function checkSpacingAndMotion() {
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, ...width < 600 && { isMobile: true, hasTouch: true } });
    try {
      const page = await start(ctx);
      const metrics = await page.evaluate(() => {
        const bounds = [...document.querySelectorAll('.spine')].map(book => book.getBoundingClientRect());
        return {
          screen: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
          minTapWidth: Math.floor(Math.min(...bounds.map(book => book.width))),
          sizes: [...new Set(bounds.map(book => `${book.width}×${book.height}`))],
        };
      });
      assert(metrics.scroll <= metrics.screen, `horizontal overflow at ${width}px`);
      assert(metrics.minTapWidth >= 44);
      assert.equal(metrics.sizes.length, 1, `spines at ${width}px should share one size`);
      if (width !== 390 && width !== 1440) console.log(`PASS layout ${width}×${height}`, metrics);

      if (width === 390 || width === 1440) {
        if (artifacts) await page.screenshot({ path: `${artifacts}/${width === 390 ? 'iphone' : 'desktop'}.png`, fullPage: true, caret: 'initial' });
        await checkSpineHandoff(page, width === 390 ? 'lammy' : 'fridge');
        if (width === 390) {
          await checkSpineHandoff(page, 'gacha');
          await spine(page, 'lammy').tap();
          await page.locator('.flight').waitFor();
          await page.locator('#return-book').click();
          await page.locator('#details').waitFor({ state: 'hidden' });
          const cdp = engine === 'chromium' ? await ctx.newCDPSession(page) : null;
          if (cdp) await cdp.send('HeapProfiler.collectGarbage');
          const before = cdp ? (await cdp.send('Runtime.getHeapUsage')).usedSize : null;
          for (let i = 0; i < 14; i++) {
            await selectBook(page, 'lammy');
            await returnBook(page);
          }
          assert.equal(await page.locator('.flight, .drag-proxy, .paper-screen').count(), 0);
          assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
          if (cdp) {
            await cdp.send('HeapProfiler.collectGarbage');
            const after = (await cdp.send('Runtime.getHeapUsage')).usedSize;
            console.log('Chromium JS heap after garbage collection (bytes)', { before, after, delta: after - before });
            await cdp.detach();
          }
        }
        await selectBook(page, 'lammy');
        await page.locator('.screen-thumb img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
        if (artifacts) await page.screenshot({ path: `${artifacts}/${width === 390 ? 'iphone' : 'desktop'}-detail.png`, caret: 'initial' });

        await ctx.route(books[4].url, route => route.fulfill({ contentType: 'text/plain', body: 'launch fixture' }));
        if (width === 1440) {
          await page.locator('#launch-book').dblclick();
          await page.locator('.hinge').waitFor();
          await page.keyboard.press('Escape');
          await page.locator('#details').waitFor({ state: 'hidden' });
          assert.equal(page.url(), base.href);
        }
        const timing = await page.evaluate(() => {
          const nav = performance.getEntriesByType('navigation')[0];
          const paint = performance.getEntriesByName('first-contentful-paint')[0];
          const resources = performance.getEntriesByType('resource').filter(resource => resource.startTime < nav.loadEventEnd);
          return {
            dom: Math.round(nav.domContentLoadedEventEnd),
            fcp: paint ? Math.round(paint.startTime) : null,
            load: Math.round(nav.loadEventEnd),
            requests: resources.length + 1,
            transfer: nav.transferSize + resources.reduce((sum, resource) => sum + resource.transferSize, 0),
          };
        });
        console.log(`PASS layout/motion ${width}×${height}`, metrics, timing);
      }
    } finally {
      await ctx.close();
    }
  }
}

try {
  if (artifacts) await mkdir(artifacts, { recursive: true });
  if (process.env.TEST_ONLY === 'offline') {
    await checkOffline();
  } else if (process.env.TEST_ONLY !== 'visual') {
    await checkSurface();
    await checkLaunches();
    if (process.env.TEST_SKIP_OFFLINE !== '1') await checkOffline();
  }
  if (!['functional', 'offline'].includes(process.env.TEST_ONLY)) await checkSpacingAndMotion();
  assert.deepEqual(errors, []);
  console.log(`PASS ${engine}: no launcher console or script errors`);
} finally {
  await browser.close();
}
