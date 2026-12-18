const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateGrahaDrishti, calculateVimshottari, findVimshottariPeriod } = require('./vedic-model.cjs');
const { resolveBirthTime } = require('./birth-time.cjs');
const { planetaryPlacementStyle } = require('./planet-style.cjs');
const { planetaryMotionConfig } = require('./motion-model.cjs');
const { createStateStore } = require('./state-store.js');

test('drishti counts the occupied house as one and wraps at house twelve', () => {
  const rows = calculateGrahaDrishti({ siderealLongitudes: Array(7).fill(330), ascendant: 0 });
  assert.deepEqual(rows[0].targetHouses, [6]);
  assert.deepEqual(rows[4].targetHouses, [3, 6, 7]);
  assert.deepEqual(rows[5].targetHouses, [4, 6, 8]);
  assert.deepEqual(rows[6].targetHouses, [2, 6, 9]);
});

test('Vimshottari periods switch at the exact boundary and stop at 120 years', () => {
  const schedule = calculateVimshottari({ birthUtcMs: 0, moonLongitude: 0 });
  const boundary = 7 * 365.25 * 86400000;
  assert.equal(findVimshottariPeriod(schedule, -1), null);
  assert.equal(findVimshottariPeriod(schedule, boundary - 1).major.lord, 'Ketu');
  assert.equal(findVimshottariPeriod(schedule, boundary).major.lord, 'Venus');
  assert.equal(findVimshottariPeriod(schedule, schedule.rangeEndMs), null);
});

test('birth time resolves fractional offsets and rejects ambiguous or missing times', () => {
  assert.equal(resolveBirthTime({ date: '2000-01-01', time: '12:00', timeZone: 'Asia/Kolkata' }).offsetHours, 5.5);
  const london = date => resolveBirthTime({ date, time: '01:30', timeZone: 'Europe/London' });
  assert.throws(() => london('2024-03-31'), /did not occur/);
  assert.throws(() => london('2024-10-27'), /occurred twice/);
});

test('retrograde motion is independent of sign friendship', () => {
  const style = planetaryPlacementStyle(2, [195, -1], 'sidereal');
  assert.equal(style.relation, 'friend');
  assert.equal(style.motion, 'retrograde');
  assert.equal(planetaryPlacementStyle(2, [195, -1], 'tropical').relation, 'unclassified');
});

test('motion chart crosses zero degrees without a 360 degree jump', () => {
  const data = { start: '2000-01-01', bodies: ['Sun'], count: 3, tropical: [[[359]], [[0]], [[1]]] };
  assert.deepEqual(planetaryMotionConfig(data, 'tropical', 1, 0).rows, [[-1, -1], [0, 0], [1, 1]]);
});

// A minimal in-memory stand-in for window.localStorage.
function fakeStorage(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {
    get length() { return data.size; },
    key: i => [...data.keys()][i] ?? null,
    getItem: k => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: k => { data.delete(k); },
    clear: () => data.clear(),
    data,
  };
}
const legacyKey = 'codex:visualization-widget-state-v2:astrology:planetary-positions';
const legacyFileKey = 'codex:visualization-widget-state-v2:' + JSON.stringify(['/srv/app/outputs/planetary-positions.html', '']);
const legacyProfile = ['birth-example', '2000-01-01', '12:00', 'London, United Kingdom', '51.50853', '-0.12574', '0', 'Europe/London', 'city'];
const legacySnapshot = JSON.stringify({ modelContent: { system: 'sidereal' }, privateContent: { profiles: [legacyProfile] } });
const openStore = (store, protocol = 'https:') => createStateStore({ storage: () => store, protocol: () => protocol });

test('legacy profiles are imported once and stay deleted after reloads', () => {
  const store = fakeStorage({ [legacyKey]: legacySnapshot });
  let app = openStore(store);
  assert.deepEqual(app.read().privateContent.profiles, [legacyProfile]);
  assert.equal(store.getItem('nakshatra-lens:migrated-v1'), '1');
  // Delete the migrated profile, then reload.
  const saved = app.read();
  saved.privateContent.profiles = [];
  app.write(saved);
  app = openStore(store);
  assert.deepEqual(app.read().privateContent.profiles, []);
  // The older key is left in place but is never read again.
  assert.equal(store.getItem(legacyKey), legacySnapshot);
});

test('clearing the current state does not re-import legacy profiles', () => {
  const store = fakeStorage({ [legacyKey]: legacySnapshot });
  openStore(store).read();
  store.removeItem('nakshatra-lens:state-v1');
  assert.equal(openStore(store).read(), null);
  assert.equal(store.getItem('nakshatra-lens:state-v1'), null);
});

test('state saved before the marker existed is marked and never replaced by legacy data', () => {
  const store = fakeStorage({ [legacyKey]: legacySnapshot, 'nakshatra-lens:state-v1': JSON.stringify({ privateContent: { profiles: [] } }) });
  assert.deepEqual(openStore(store).read().privateContent.profiles, []);
  store.removeItem('nakshatra-lens:state-v1');
  assert.equal(openStore(store).read(), null);
});

test('the path-keyed file:// copy is imported once', () => {
  const store = fakeStorage({ [legacyFileKey]: legacySnapshot });
  assert.equal(openStore(store, 'https:').read(), null);
  assert.equal(store.getItem('nakshatra-lens:migrated-v1'), '1');
  const fileStore = fakeStorage({ [legacyFileKey]: legacySnapshot });
  assert.deepEqual(openStore(fileStore, 'file:').read().privateContent.profiles, [legacyProfile]);
  fileStore.clear();
  fileStore.setItem('nakshatra-lens:migrated-v1', '1');
  fileStore.setItem(legacyFileKey, legacySnapshot);
  assert.equal(openStore(fileStore, 'file:').read(), null);
});

test('a refused import write retries the import instead of marking it done', () => {
  const store = fakeStorage({ [legacyKey]: legacySnapshot });
  const setItem = store.setItem;
  store.setItem = () => { throw Error('quota'); };
  assert.deepEqual(openStore(store).read().privateContent.profiles, [legacyProfile]);
  assert.equal(store.getItem('nakshatra-lens:migrated-v1'), null);
  store.setItem = setItem;
  assert.deepEqual(openStore(store).read().privateContent.profiles, [legacyProfile]);
  assert.equal(store.getItem('nakshatra-lens:migrated-v1'), '1');
});
