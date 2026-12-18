// Only synthetic input in a fresh browser context. Never read a user's browser profile.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const appUrl = pathToFileURL(path.resolve(__dirname, '../outputs/planetary-positions.html')).href;
const stateKey = 'nakshatra-lens:state-v1';
const previousKey = 'codex:visualization-widget-state-v2:astrology:planetary-positions';

async function openPage(context, viewport) {
  const page = await context.newPage({ viewport });
  const problems = [];
  page.on('pageerror', error => problems.push('page error: ' + error.message));
  page.on('console', message => { if (message.type() === 'error') problems.push('console error: ' + message.text()); });
  // The app must not contact any server. Anything other than the file itself fails the check.
  page.on('request', request => { if (request.url() !== appUrl && !request.url().startsWith('data:')) problems.push('request: ' + request.url()); });
  await page.route(/^(https?|wss?|ftp):/, route => route.abort());
  page.setDefaultTimeout(10000);
  await page.goto(appUrl);
  return { page, problems, control: id => page.locator('#pc-' + id) };
}

async function smoke() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const context = await browser.newContext();
    const { page, problems, control } = await openPage(context, { width: 1280, height: 900 });
    await control('wheel').locator('svg').waitFor();
    assert.equal(await page.locator('iframe').count(), 0, 'The page must not use a wrapper frame');
    await control('motion-chart').locator('svg polyline').first().waitFor();
    assert.match(await control('motion-chart').innerText(), /transit motion/);
    assert.match(await control('motion-chart').locator('p').textContent(), /Retrograde is apparent backward motion/);
    await control('date').fill('2000-02-29');
    await control('date').press('Tab');
    await control('next-day').click();
    assert.equal(await control('date').inputValue(), '2000-03-01');
    await control('edit-birth').click();
    await control('birth-date').fill('2000-01-01');
    await control('birth-time').fill('12:00');
    await control('birth-time').press('Tab');
    assert.equal(await control('offset').inputValue(), '');
    assert.match(await control('error').innerText(), /UTC offset/);
    assert.ok(await control('error').isVisible());
    await control('offset').fill('0');
    await control('offset').press('Tab');
    assert.ok(await control('error').isHidden());
    await control('place').fill('New York City, New York, United States');
    await control('place').press('Tab');
    assert.equal(await control('offset').inputValue(), '-5');
    await control('place').fill('Unlisted test location');
    await control('place').press('Tab');
    assert.equal(await control('offset').inputValue(), '');
    assert.ok(await control('error').isVisible());
    await control('place').fill('London, United Kingdom');
    await control('place').press('Tab');
    assert.equal(await control('offset').inputValue(), '0');
    assert.ok(await control('error').isHidden());
    await control('save-profile').click();
    await control('profile-status').filter({ hasText: 'Saved' }).waitFor();
    await control('birth-done').click();
    await control('tab-transit').click();
    await control('insights').waitFor();
    assert.equal(await control('drishti-table').locator('tbody tr').count(), 12);
    assert.equal(await control('insights').locator('[data-key="vargas"] tbody tr').count(), 24);
    assert.equal(await control('insights').locator('[data-key="points"] tbody tr:last-child td:last-child').textContent(), '337');

    // Night reading changes the page colours and survives a reload with the saved profile.
    const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const light = await background();
    await control('night-reading').check();
    await page.waitForFunction(() => document.documentElement.style.colorScheme === 'dark');
    assert.notEqual(await background(), light);
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key) || '{}').privateContent?.nightReading === true, stateKey);
    const saved = await page.evaluate(key => localStorage.getItem(key), stateKey);
    assert.ok(new TextEncoder().encode(saved).length <= 15360);
    await page.reload();
    await control('wheel').locator('svg').waitFor();
    assert.ok(await control('night-reading').isChecked());
    assert.equal(await control('profile').locator('option[value^="birth-"]').count(), 1);
    assert.match(await control('profile').locator('option[value^="birth-"]').textContent(), /1 January 2000 · 12:00 · London/);
    await control('insights').waitFor();
    assert.equal(await control('drishti-table').locator('tbody tr').count(), 12);
    await page.setViewportSize({ width: 375, height: 800 });
    await control('night-reading').uncheck();
    await page.waitForFunction(() => document.documentElement.style.colorScheme === 'light');
    await control('motion-chart').locator('svg polyline').first().waitFor();
    assert.deepEqual(problems, []);
    await context.close();

    // Profiles saved by earlier standalone copies are read once from the previous key.
    const migration = await browser.newContext();
    const first = await openPage(migration, { width: 1024, height: 800 });
    // Fictional example profile in the packed tuple format.
    const example = ['birth-example', '2000-01-01', '12:00', 'London, United Kingdom', '51.50853', '-0.12574', '0', 'Europe/London', 'city'];
    const snapshot = { modelContent: { system: 'sidereal', tab: 'transit' }, privateContent: { nightReading: false } };
    const second = [...example];
    second[0] = 'birth-second';
    second[1] = '2000-02-01';
    snapshot.privateContent.profiles = [example, second];
    await first.page.evaluate(([key, value]) => { localStorage.clear(); localStorage.setItem(key, value); }, [previousKey, JSON.stringify(snapshot)]);
    await first.page.reload();
    await first.control('wheel').locator('svg').waitFor();
    assert.equal(await first.control('profile').locator('option[value="birth-example"]').count(), 1);
    assert.ok(await first.page.evaluate(key => localStorage.getItem(key) !== null, stateKey));
    // Deleting the imported profile sticks: the previous key is never read again.
    await first.control('profile').selectOption('birth-example');
    await first.control('edit-birth').click();
    await first.control('remove-profile').click();
    await first.control('profile-status').filter({ hasText: 'Removed saved profile' }).waitFor();
    await first.page.reload();
    await first.control('wheel').locator('svg').waitFor();
    assert.equal(await first.control('profile').locator('option[value="birth-example"]').count(), 0);
    assert.equal(await first.control('profile').locator('option[value="birth-second"]').count(), 1);
    assert.equal(await first.page.evaluate(key => localStorage.getItem(key), previousKey), JSON.stringify(snapshot));
    // Clearing the current state does not bring the old snapshot back either.
    await first.page.evaluate(key => localStorage.removeItem(key), stateKey);
    await first.page.reload();
    await first.control('wheel').locator('svg').waitFor();
    assert.equal(await first.control('profile').locator('option[value="birth-example"]').count(), 0);
    assert.deepEqual(first.problems, []);
    await migration.close();
    console.log('Offline wheel, motion chart, date controls, natal calculations, saved profiles, one-time migration and night reading passed.');
  } finally {
    await browser.close();
  }
}
smoke().catch(error => { console.error(error); process.exitCode = 1; });
