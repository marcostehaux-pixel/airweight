// BOEING 787-9 STABILIZER TRIM
// FLAPS 5 - MAX TAKEOFF THRUST
// FOR TRAINING PURPOSES ONLY

const KG_TO_LB = 2.20462262185

const CG_VALUES = [
  6, 10, 14, 18, 22, 26, 30, 34, 38
]

// Weight expressed in 1000 LB
// Columns correspond to CG_VALUES

const TRIM_TABLE = [
  [260, 5.25, 4.50, 3.75, 3.00, 2.25, 1.50, 0.50, 0.25, 0.25],
  [280, 6.00, 5.25, 4.25, 3.50, 2.75, 1.75, 1.00, 0.25, 0.25],
  [300, 7.00, 6.00, 5.00, 4.00, 3.00, 2.25, 1.25, 0.25, 0.25],
  [320, 7.50, 6.50, 5.50, 4.50, 3.50, 2.50, 1.50, 0.50, 0.25],
  [340, 8.00, 7.00, 6.00, 4.75, 3.75, 2.75, 1.75, 0.75, 0.25],
  [360, 8.50, 7.50, 6.25, 5.25, 4.25, 3.25, 2.00, 1.00, 0.25],
  [380, 8.75, 7.50, 6.50, 5.50, 4.50, 3.25, 2.25, 1.25, 0.25],
  [400, 8.75, 7.75, 6.75, 5.75, 4.50, 3.50, 2.50, 1.50, 0.25],
  [420, 9.00, 8.00, 6.75, 5.75, 4.75, 3.75, 2.75, 1.50, 0.50],
  [440, 9.25, 8.00, 7.00, 6.00, 5.00, 4.00, 2.75, 1.75, 0.75],
  [460, 9.50, 8.50, 7.50, 6.25, 5.25, 4.25, 3.00, 2.00, 1.00],
  [480, 10.00, 8.75, 7.75, 6.75, 5.50, 4.50, 3.25, 2.25, 1.25],
  [484, 10.00, 9.00, 7.75, 6.75, 5.50, 4.50, 3.50, 2.25, 1.25],
  [500, 10.00, 9.00, 7.75, 6.75, 5.50, 4.50, 3.50, 2.25, 1.25]
]

function interpolate(x, x1, x2, y1, y2) {

  if (x1 === x2) return y1

  return y1 +
    ((x - x1) / (x2 - x1)) *
    (y2 - y1)
}

function findInterval(values, target) {

  for (let i = 0; i < values.length - 1; i++) {

    if (
      target >= values[i] &&
      target <= values[i + 1]
    ) {
      return [i, i + 1]
    }
  }

  return null
}

export function calculateB787Trim(
  takeoffWeightKg,
  takeoffCG
) {

  if (
    !Number.isFinite(takeoffWeightKg) ||
    !Number.isFinite(takeoffCG)
  ) {
    return NaN
  }

  const weight = takeoffWeightKg * KG_TO_LB / 1000

  const weights = TRIM_TABLE.map(row => row[0])

  if (
    weight < weights[0] ||
    weight > weights[weights.length - 1] ||
    takeoffCG < CG_VALUES[0] ||
    takeoffCG > CG_VALUES[CG_VALUES.length - 1]
  ) {
    return NaN
  }

  const weightInterval =
    findInterval(weights, weight)

  const cgInterval =
    findInterval(CG_VALUES, takeoffCG)

  if (!weightInterval || !cgInterval) {
    return NaN
  }

  const [w1, w2] = weightInterval
  const [c1, c2] = cgInterval

  const trimLowerWeight = interpolate(
    takeoffCG,
    CG_VALUES[c1],
    CG_VALUES[c2],
    TRIM_TABLE[w1][c1 + 1],
    TRIM_TABLE[w1][c2 + 1]
  )

  const trimUpperWeight = interpolate(
    takeoffCG,
    CG_VALUES[c1],
    CG_VALUES[c2],
    TRIM_TABLE[w2][c1 + 1],
    TRIM_TABLE[w2][c2 + 1]
  )

  return interpolate(
    weight,
    weights[w1],
    weights[w2],
    trimLowerWeight,
    trimUpperWeight
  )
}