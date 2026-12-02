// A320 THS - TRAINING ONLY
// Provisional reference scale

export function calculateA320Trim(takeoffCG) {

  if (
    !Number.isFinite(takeoffCG) ||
    takeoffCG < 17 ||
    takeoffCG > 40
  ) {
    return NaN
  }

  return (30.87 - takeoffCG) / 3.65
}