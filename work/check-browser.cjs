// Only synthetic input in a fresh browser context. Never read a user's browser profile.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function smoke() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(10000);
    await page.route(/^https?:/, route => route.abort());
    await page.goto(pathToFileURL(path.resolve(__dirname, '../outputs/planetary-positions.html')).href);
    const frame = page.frameLocator('iframe');
    const control = id => frame.locator('#pc-' + id);
    await control('wheel').locator('svg').waitFor();
    await control('date').fill('2000-02-29');
    await control('next-day').click();
    assert.equal(await control('date').inputValue(), '2000-03-01');
    await control('edit-birth').click();
    await control('birth-date').fill('2000-01-01');
    await control('birth-time').fill('12:00');
    await control('place').fill('London, United Kingdom');
    await control('place').press('Tab');
    await control('birth-done').click();
    await control('tab-transit').click();
    await control('insights').waitFor();
    assert.equal(await control('drishti-table').locator('tbody tr').count(), 12);
    assert.equal(await control('insights').locator('[data-key="vargas"] tbody tr').count(), 24);
    assert.equal(await control('insights').locator('[data-key="points"] tbody tr:last-child td:last-child').textContent(), '337');
    await page.setViewportSize({ width: 375, height: 800 });
    await control('night-reading').check();
    assert.deepEqual(errors, []);
    console.log('Offline wheel, date controls, natal calculations and mobile theme passed.');
  } finally {
    await browser.close();
  }
}
smoke().catch(error => { console.error(error); process.exitCode = 1; });
