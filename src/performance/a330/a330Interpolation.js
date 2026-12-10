
/**
 * OPERDAT — A330
 * Performance table interpolation utilities.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

export function interpolateLinear(x, x1, x2, y1, y2) {
  const values = [x, x1, x2, y1, y2];

  if (!values.every(Number.isFinite)) {
    throw new Error('Invalid interpolation data');
  }

  if (x1 === x2) {
    throw new Error('Invalid interpolation interval');
  }

  if (x < Math.min(x1, x2) || x > Math.max(x1, x2)) {
    throw new Error('Value outside reference range');
  }

  return y1 + ((x - x1) * (y2 - y1)) / (x2 - x1);
}

export function interpolateTable(points, x, xKey, yKey) {
  if (!Array.isArray(points) || points.length < 2) {
    throw new Error('Insufficient performance reference data');
  }

  if (!Number.isFinite(x)) {
    throw new Error('Invalid interpolation input');
  }

  const sorted = [...points].sort(
    (a, b) => a[xKey] - b[xKey]
  );

  for (let i = 0; i < sorted.length; i++) {
    if (
      !Number.isFinite(sorted[i][xKey]) ||
      !Number.isFinite(sorted[i][yKey])
    ) {
      throw new Error('Invalid performance table');
    }

    if (
      i > 0 &&
      sorted[i][xKey] === sorted[i - 1][xKey]
    ) {
      throw new Error('Duplicate reference point');
    }
  }

  if (
    x < sorted[0][xKey] ||
    x > sorted[sorted.length - 1][xKey]
  ) {
    throw new Error('Input outside performance table range');
  }

  const exact = sorted.find(point => point[xKey] === x);

  if (exact) {
    return exact[yKey];
  }

  const upperIndex = sorted.findIndex(
    point => point[xKey] > x
  );

  const lower = sorted[upperIndex - 1];
  const upper = sorted[upperIndex];

  return interpolateLinear(
    x,
    lower[xKey],
    upper[xKey],
    lower[yKey],
    upper[yKey]
  );
}
