
/**
 * OPERDAT — A330-202
 * OBSTACLE LIMIT
 *
 * Simulated height/distance reference tables.
 * NOT CERTIFIED AIRBUS PERFORMANCE DATA.
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

const MAX_TRAINING_WEIGHT_KG = 230000;

const HEIGHTS_FT = [0, 250, 500, 1000, 1500];
const DISTANCES_M = [1000, 3000, 5000, 10000, 20000];

// Illustrative reference tables at OAT 15°C, PA 0 ft.
// Rows: obstacle heights.
// Columns: distances from Brake Release Point.
const REFERENCE_TABLES = {
  '1+F': [
    [200000, 211000, 217000, 224000, 228000],
    [185000, 203000, 213000, 222000, 227000],
    [170000, 195000, 209000, 219000, 225000],
    [150000, 180000, 198000, 213000, 222000],
    [130000, 165000, 187000, 207000, 219000]
  ],
  '2': [
    [202000, 214000, 220000, 226000, 230000],
    [187000, 206000, 216000, 224000, 229000],
    [172000, 198000, 212000, 221000, 227000],
    [152000, 183000, 201000, 215000, 224000],
    [132000, 168000, 190000, 209000, 221000]
  ],
  '3': [
    [198000, 210000, 216000, 223000, 227000],
    [183000, 202000, 212000, 221000, 226000],
    [168000, 194000, 208000, 218000, 224000],
    [148000, 179000, 197000, 212000, 221000],
    [128000, 164000, 186000, 206000, 218000]
  ]
};

function requiredNumber(value, label) {
  if (value === '' || value === null || value === undefined) {
    throw new Error(`${label} is required`);
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw new Error(`Invalid ${label}`);
  }

  return number;
}

function validateRange(value, min, max, label) {
  if (value < min || value > max) {
    throw new Error(`${label} outside training chart range`);
  }
}

function interpolate(x, x1, x2, y1, y2) {
  if (x1 === x2) return y1;

  return y1 +
    ((x - x1) / (x2 - x1)) * (y2 - y1);
}

function findInterval(values, value) {
  for (let i = 0; i < values.length - 1; i++) {
    if (value >= values[i] && value <= values[i + 1]) {
      return i;
    }
  }

  throw new Error('OUT OF CHART RANGE');
}

function interpolateHeightDistance(
  table,
  heightFt,
  distanceM
) {
  const heightIndex = findInterval(HEIGHTS_FT, heightFt);
  const distanceIndex = findInterval(DISTANCES_M, distanceM);

  const h1 = HEIGHTS_FT[heightIndex];
  const h2 = HEIGHTS_FT[heightIndex + 1];

  const d1 = DISTANCES_M[distanceIndex];
  const d2 = DISTANCES_M[distanceIndex + 1];

  const lowerHeightWeight = interpolate(
    distanceM,
    d1,
    d2,
    table[heightIndex][distanceIndex],
    table[heightIndex][distanceIndex + 1]
  );

  const upperHeightWeight = interpolate(
    distanceM,
    d1,
    d2,
    table[heightIndex + 1][distanceIndex],
    table[heightIndex + 1][distanceIndex + 1]
  );

  return interpolate(
    heightFt,
    h1,
    h2,
    lowerHeightWeight,
    upperHeightWeight
  );
}

export function calculateA330ObstacleLimit({
  flaps = '2',
  obstacleHeightFt,
  distanceFromBrakeReleaseM,
  oatC,
  pressureAltitudeFt,
  windComponentKt = 0,
  packsOff = false,
  engineAntiIce = false,
  wingAntiIce = false
}) {
  const selectedFlaps = String(flaps);
  const table = REFERENCE_TABLES[selectedFlaps];

  if (!table) {
    throw new Error('Unsupported A330 flaps configuration');
  }

  const height = requiredNumber(
    obstacleHeightFt,
    'Obstacle Height'
  );

  const distance = requiredNumber(
    distanceFromBrakeReleaseM,
    'Obstacle Distance'
  );

  const oat = requiredNumber(oatC, 'OAT');

  const altitude = requiredNumber(
    pressureAltitudeFt,
    'Pressure Altitude'
  );

  const wind = requiredNumber(
    windComponentKt,
    'Wind Component'
  );

  validateRange(height, 0, 1500, 'Obstacle height');
  validateRange(distance, 1000, 20000, 'Obstacle distance');
  validateRange(oat, -20, 55, 'OAT');
  validateRange(altitude, -1000, 10000, 'Pressure altitude');
  validateRange(wind, -20, 40, 'Wind component');

  if (wingAntiIce && !engineAntiIce) {
    throw new Error(
      'Wing Anti-Ice requires Engine Anti-Ice'
    );
  }

  if (packsOff && engineAntiIce) {
    throw new Error(
      'PACKS OFF with Anti-Ice is not supported'
    );
  }

  // 1. Height / distance reference weight.
  const referenceWeightKg = Math.round(
    interpolateHeightDistance(table, height, distance)
  );

  // 2. Atmospheric corrections.
  // Illustrative A330 training coefficients.
  const oatCorrectionKg = Math.round(
    -(oat - 15) * 440
  );

  const paCorrectionKg = Math.round(
    -(altitude / 1000) * 2600
  );

  const windCorrectionKg = Math.round(
    wind >= 0
      ? wind * 260
      : wind * 520
  );

  // 3. Aircraft configuration corrections.
  let configurationCorrectionKg = 0;

  if (packsOff) {
    configurationCorrectionKg += 1200;
  }

  if (engineAntiIce && wingAntiIce) {
    configurationCorrectionKg -= 4500;
  } else if (engineAntiIce) {
    configurationCorrectionKg -= 1800;
  }

  // 4. Final obstacle-limit weight.
  const rawObstacleLimitKg =
    referenceWeightKg +
    oatCorrectionKg +
    paCorrectionKg +
    windCorrectionKg +
    configurationCorrectionKg;

  const obstacleLimitWeightKg = Math.round(
    Math.max(
      0,
      Math.min(MAX_TRAINING_WEIGHT_KG, rawObstacleLimitKg)
    )
  );

  return {
    aircraft: 'A330-202',
    calculation: 'OBSTACLE_LIMIT',
    flaps: selectedFlaps,

    obstacleHeightFt: height,
    distanceFromBrakeReleaseM: distance,

    oatC: oat,
    pressureAltitudeFt: altitude,
    windComponentKt: wind,

    packsOff,
    engineAntiIce,
    wingAntiIce,

    referenceWeightKg,
    oatCorrectionKg,
    paCorrectionKg,
    windCorrectionKg,
    configurationCorrectionKg,

    obstacleLimitWeightKg,

    status: 'SIMULATED_TRAINING_DATA',
    operationalUsePermitted: false
  };
}

