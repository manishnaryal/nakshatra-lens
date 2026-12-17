// Synchronous, lossless expansion of the published five/six-decimal snapshots.
// Already expanded ephemeris objects are accepted unchanged.
function decodePlanetaryEphemeris(data) {
  if (data && Array.isArray(data.sidereal)) return data;
  if (!data || data.siderealEncoding !== 'daily-offset-residual-v1' ||
      !Array.isArray(data.siderealPacked) || !Array.isArray(data.tropical) ||
      !Array.isArray(data.bodies) || data.siderealPacked.length !== data.count ||
      data.tropical.length !== data.count) {
    throw new Error('The planetary position data could not be decoded.');
  }
  const longitudeScale = 100000;
  const speedScale = 1000000;
  const circle = 36000000;
  const count = data.bodies.length;
  const wrap = n => ((n % circle) + circle) % circle;
  const result = data.siderealPacked.map((row, day) => {
    const tropical = data.tropical[day];
    if (!Array.isArray(row) || row.length !== 3 ||
        !Number.isInteger(row[0]) || !Number.isInteger(row[1]) ||
        typeof row[2] !== 'string' || row[2].length !== count * 2 ||
        !/^[A-G]+$/.test(row[2]) || !Array.isArray(tropical) || tropical.length !== count) {
      throw new Error('A planetary position snapshot could not be decoded.');
    }
    return tropical.map((point, body) => {
      if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) {
        throw new Error('A planetary position snapshot is invalid.');
      }
      const longitudeResidual = row[2].charCodeAt(body * 2) - 68;
      const speedResidual = row[2].charCodeAt(body * 2 + 1) - 68;
      return [
        wrap(Math.round(point[0] * longitudeScale) - row[0] - longitudeResidual) / longitudeScale,
        (Math.round(point[1] * speedScale) - row[1] - speedResidual) / speedScale
      ];
    });
  });
  data.sidereal = result;
  delete data.siderealPacked;
  delete data.siderealEncoding;
  return data;
}
