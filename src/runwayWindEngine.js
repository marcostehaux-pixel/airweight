
const toRadians = (degrees) => degrees * Math.PI / 180

export function calculateRunwayWind({
  runway,
  windDirection,
  windSpeed
}) {
  const match = String(runway)
    .trim()
    .match(/^(0?[1-9]|[12]\d|3[0-6])\s*\/\s*(0?[1-9]|[12]\d|3[0-6])$/)

  if (!match) {
    throw new Error('Invalid runway format. Example: 13/31')
  }

  const runwayA = Number(match[1])
  const runwayB = Number(match[2])

  if ((runwayA + 18 - 1) % 36 + 1 !== runwayB) {
    throw new Error('Runway headings must be reciprocal.')
  }

  const direction = Number(windDirection)
  const speed = Number(windSpeed)

  if (
    windDirection === '' ||
    windSpeed === '' ||
    !Number.isFinite(direction) ||
    !Number.isFinite(speed) ||
    direction < 0 ||
    direction > 360 ||
    speed < 0
  ) {
    throw new Error('Invalid wind data.')
  }

  const calculate = (runwayNumber) => {
    const heading = runwayNumber * 10

    const signedAngle =
      ((direction - heading + 540) % 360) - 180

    const radians = toRadians(signedAngle)

    const headwind = speed * Math.cos(radians)
    const crosswind = speed * Math.sin(radians)

    return {
      runway: String(runwayNumber).padStart(2, '0'),
      heading,
      angle: Math.abs(signedAngle),
      headwind,
      crosswind: Math.abs(crosswind),
      crosswindSide:
        Math.abs(crosswind) < 0.000001
          ? 'NONE'
          : crosswind > 0
            ? 'RIGHT'
            : 'LEFT'
    }
  }

  const resultA = calculate(runwayA)
  const resultB = calculate(runwayB)

  const selected =
    resultA.headwind >= resultB.headwind
      ? resultA
      : resultB

  const calmWind = speed === 0
  const equalComponents =
    Math.abs(resultA.headwind - resultB.headwind) < 0.000001

  return {
    runwayInput: runway,
    windDirection: direction,
    windSpeed: speed,
    selectedRunway:
      calmWind || equalComponents ? null : selected.runway,
    status:
      calmWind
        ? 'CALM WIND'
        : equalComponents
          ? 'NO WIND PREFERENCE'
          : 'RUNWAY SELECTED',
    headwind: Math.max(0, selected.headwind),
    tailwind: Math.max(0, -selected.headwind),
    crosswind: selected.crosswind,
    crosswindSide: selected.crosswindSide,
    angle: selected.angle,
    runwayResults: [resultA, resultB]
  }
}
