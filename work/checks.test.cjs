const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateGrahaDrishti, calculateVimshottari, findVimshottariPeriod } = require('./vedic-model.cjs');
const { resolveBirthTime } = require('./birth-time.cjs');
const { planetaryPlacementStyle } = require('./planet-style.cjs');
const { planetaryMotionConfig } = require('./motion-model.cjs');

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
