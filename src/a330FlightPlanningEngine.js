/**
 * OPERDAT — FLIGHT PLANNING TRAINING
 * Airbus A330-202 — Generic Training Model
 *
 * Reference exercise:
 * SAEZ → SBGR
 * Alternate: SBKP
 *
 * FOR TRAINING PURPOSES ONLY.
 * NOT FOR OPERATIONAL USE.
 */

export const A330_TRAINING_REFERENCE = {
  aircraftType: 'A330-202',
  engineType: 'CF6-80E1A4',

  departure: 'SAEZ',
  destination: 'SBGR',
  alternate: 'SBKP',

  referenceLandingWeightKg: 140000,

  dryOperatingWeightKg: 120000,
  maxZeroFuelWeightKg: 170000,
  maxTakeoffWeightKg: 230000,
  maxLandingWeightKg: 182000,
  maxRampWeightKg: 230900,
  maxFuelCapacityKg: 109186,

  referenceMach: 0.80,

  finalReserveTimeMinutes: 30,
  finalReserveAltitudeFt: 1500,

  simulated: true,
  operationalUse: false
};
/**
 * A330 — Ground Distance / Air Distance
 * Source: JAI FCOM PER-OPD-CON-AEO P 2/6
 * Mach .80 — All Engines Operative
 * Training only.
 */

// Positive = tailwind / Negative = headwind
const A330_WIND_COMPONENTS = [
  150, 100, 50, 0, -50, -100, -150
];

// Ground Distance NM : Air Distance NM
const A330_AIR_DISTANCE_M80 = {
  10:    [8, 8, 9, 10, 11, 13, 15],
  20:    [15, 16, 18, 20, 22, 26, 30],
  30:    [23, 25, 27, 30, 34, 38, 44],
  40:    [30, 33, 36, 40, 45, 51, 59],
  50:    [38, 41, 45, 50, 56, 64, 74],
  100:   [75, 82, 90, 100, 112, 128, 148],
  200:   [151, 164, 180, 200, 224, 255, 296],
  300:   [226, 247, 271, 300, 336, 383, 445],
  400:   [302, 329, 361, 400, 449, 511, 593],
  500:   [377, 411, 451, 500, 561, 638, 741],
  1000:  [755, 822, 902, 1000, 1122, 1277, 1482],
  1500:  [1132, 1233, 1353, 1500, 1682, 1915, 2223],
  2000:  [1509, 1644, 1804, 2000, 2243, 2554, 2964],
  2500:  [1886, 2054, 2255, 2500, 2804, 3192, 3705],
  3000:  [2264, 2465, 2707, 3000, 3365, 3831, 4446],
  3500:  [2641, 2876, 3158, 3500, 3926, 4469, 5187],
  4000:  [3018, 3287, 3609, 4000, 4486, 5108, 5928],
  4500:  [3395, 3698, 4060, 4500, 5047, 5746, 6669],
  5000:  [3773, 4109, 4511, 5000, 5608, 6385, 7411],
  5500:  [4150, 4520, 4962, 5500, 6169, 7023, 8152],
  6000:  [4527, 4931, 5413, 6000, 6730, 7661, 8893],
  6500:  [4905, 5342, 5864, 6500, 7290, 8300, 9634],
  7000:  [5282, 5753, 6315, 7000, 7851, 8938, 10375],
  7500:  [5659, 6163, 6766, 7500, 8412, 9577, 11116],
  8000:  [6036, 6574, 7217, 8000, 8973, 10215, 11857],
  8500:  [6414, 6985, 7669, 8500, 9534, 10854, 12598],
  9000:  [6791, 7396, 8120, 9000, 10095, 11492, 13339],
  9500:  [7168, 7807, 8571, 9500, 10655, 12131, 14080],
  10000: [7546, 8218, 9022, 10000, 11216, 12769, 14821]
};
function a330Interpolate(x, x1, x2, y1, y2) {
  if (x1 === x2) return y1;

  return y1 +
    ((x - x1) / (x2 - x1)) * (y2 - y1);
}

/**
 * A330 — Air Distance calculation
 * Bilinear interpolation — Mach .80
 * NOT FOR OPERATIONAL USE.
 */

export function calculateA330AirDistance({
  groundDistance,
  averageWind = 0
} = {}) {

  if (
    groundDistance == null ||
    groundDistance === '' ||
    averageWind == null ||
    averageWind === ''
  ) {
    return null;
  }

  const distance = Number(groundDistance);
  const wind = Number(averageWind);

  if (
    !Number.isFinite(distance) ||
    !Number.isFinite(wind) ||
    distance < 10 ||
    distance > 10000 ||
    wind < -150 ||
    wind > 150
  ) {
    return null;
  }

  const distances = Object.keys(A330_AIR_DISTANCE_M80)
    .map(Number)
    .sort((a, b) => a - b);

  const lowerDistance = distances
    .filter(d => d <= distance)
    .at(-1);

  const upperDistance = distances
    .find(d => d >= distance);

  const winds = [...A330_WIND_COMPONENTS]
    .sort((a, b) => a - b);

  const lowerWind = winds
    .filter(w => w <= wind)
    .at(-1);

  const upperWind = winds
    .find(w => w >= wind);

  const lowerWindIndex =
    A330_WIND_COMPONENTS.indexOf(lowerWind);

  const upperWindIndex =
    A330_WIND_COMPONENTS.indexOf(upperWind);

  const lowerRow =
    A330_AIR_DISTANCE_M80[lowerDistance];

  const upperRow =
    A330_AIR_DISTANCE_M80[upperDistance];

  const lowerAirDistance = a330Interpolate(
    wind,
    lowerWind,
    upperWind,
    lowerRow[lowerWindIndex],
    lowerRow[upperWindIndex]
  );

  const upperAirDistance = a330Interpolate(
    wind,
    lowerWind,
    upperWind,
    upperRow[lowerWindIndex],
    upperRow[upperWindIndex]
  );

  const airDistance = a330Interpolate(
    distance,
    lowerDistance,
    upperDistance,
    lowerAirDistance,
    upperAirDistance
  );

  return {
    groundDistance: distance,
    averageWind: wind,
    airDistance: Math.round(airDistance),
    mach: 0.80,
    model: 'A330-202 M.80 TRAINING',
    simulated: true,
    operationalUse: false
  };
}
/**
 * A330-200 CF6-80E1A4
 * FLIGHT PLANNING M.80
 *
 * Source: JAI FCOM — PDF page 300
 * PER-FPL-FLP-QFP-40 P 6/26
 * Reference landing weight: 140000 kg
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

const A330_FLIGHT_LEVELS = [
  310, 330, 350, 370, 390, 410
];

const A330_TRIP_M80 = {
  200: {
    fuel: [3500,3488,3486,3494,null,null],
    time: [38,38,39,39,null,null],
    correction: [12,13,null]
  },
  300: {
    fuel: [4645,4567,4506,4465,4441,4432],
    time: [51,51,52,52,52,52],
    correction: [14,16,18]
  },
  400: {
    fuel: [5793,5649,5529,5438,5374,5334],
    time: [64,64,65,65,65,65],
    correction: [16,19,22]
  },
  500: {
    fuel: [6944,6733,6554,6414,6310,6240],
    time: [77,77,78,78,78,78],
    correction: [18,22,26]
  },
  600: {
    fuel: [8097,7820,7582,7394,7249,7149],
    time: [90,90,91,91,91,91],
    correction: [21,25,30]
  },
  700: {
    fuel: [9253,8910,8613,8377,8192,8062],
    time: [102,103,104,104,104,104],
    correction: [23,28,34]
  },
  800: {
    fuel: [10411,10002,9647,9362,9138,8979],
    time: [115,116,117,117,117,117],
    correction: [25,31,38]
  },
  900: {
    fuel: [11572,11096,10684,10350,10087,9900],
    time: [128,129,130,130,130,130],
    correction: [28,34,42]
  },
  1000: {
    fuel: [12735,12193,11723,11342,11040,10824],
    time: [141,142,143,143,143,143],
    correction: [30,37,46]
  },
  1100: {
    fuel: [13901,13292,12766,12336,11995,11752],
    time: [154,155,156,156,156,156],
    correction: [33,41,50]
  },
  1200: {
    fuel: [15070,14395,13811,13334,12954,12683],
    time: [167,168,169,169,169,169],
    correction: [35,44,54]
  },
  1300: {
    fuel: [16240,15500,14859,14334,13916,13618],
    time: [179,181,182,183,183,183],
    correction: [37,47,59]
  },
  1400: {
    fuel: [17413,16608,15911,15338,14882,14558],
    time: [192,193,195,196,196,196],
    correction: [40,50,63]
  },
  1500: {
    fuel: [18589,17718,16966,16346,15851,15502],
    time: [205,207,208,209,209,209],
    correction: [42,54,67]
  },
  1600: {
    fuel: [19766,18831,18023,17356,16825,16450],
    time: [218,219,221,222,222,222],
    correction: [45,57,72]
  },
  1700: {
    fuel: [20947,19947,19084,18370,17802,17402],
    time: [231,232,234,235,235,235],
    correction: [48,61,77]
  },
  1800: {
    fuel: [22131,21066,20148,19386,18783,18358],
    time: [243,245,247,248,248,248],
    correction: [50,64,81]
  },
  1900: {
    fuel: [23318,22188,21215,20407,19768,19318],
    time: [256,258,260,261,261,261],
    correction: [53,68,86]
  },
  2000: {
    fuel: [24507,23313,22286,21431,20755,20282],
    time: [269,271,273,274,274,274],
    correction: [56,71,91]
  },
  2100: {
    fuel: [25698,24441,23361,22458,21749,21251],
    time: [282,284,286,287,287,287],
    correction: [59,75,97]
  },
  2200: {
    fuel: [26892,25571,24438,23489,22746,22225],
    time: [295,297,299,300,300,300],
    correction: [62,79,103]
  },
  2300: {
    fuel: [28089,26704,25518,24524,23746,23224],
    time: [307,310,312,314,314,314],
    correction: [65,82,108]
  },
  2400: {
    fuel: [29289,27840,26601,25561,24751,24210],
    time: [320,323,325,327,327,327],
    correction: [68,86,114]
  },
  2500: {
    fuel: [30493,28980,27688,26602,25759,25201],
    time: [333,336,338,340,340,340],
    correction: [71,90,121]
  },
  2600: {
    fuel: [31700,30124,28779,27646,26770,26196],
    time: [346,349,351,353,353,353],
    correction: [74,93,126]
  },
  2700: {
    fuel: [32910,31271,29872,28695,27817,27196],
    time: [359,361,364,366,366,366],
    correction: [77,97,132]
  }
};
// Continuación de la tabla M.80.
// Fuente: LOAD y PERF, página 20.
// Tiempos expresados en minutos.

Object.assign(A330_TRIP_M80, {
  2800: {
    fuel: [34123,32422,30969,29746,28842,28202],
    time: [371,374,377,379,379,379],
    correction: [80,101,138]
  },
  2900: {
    fuel: [35338,33576,32070,30802,29870,29213],
    time: [384,387,390,392,392,392],
    correction: [83,105,144]
  },
  3000: {
    fuel: [36557,34734,33173,31860,30904,30232],
    time: [397,400,403,405,405,405],
    correction: [87,111,149]
  },
  3100: {
    fuel: [37778,35894,34281,32923,31942,31261],
    time: [410,413,416,418,418,418],
    correction: [90,115,155]
  },
  3200: {
    fuel: [39003,37058,35391,34033,32985,32296],
    time: [423,426,430,431,431,431],
    correction: [94,119,161]
  },
  3300: {
    fuel: [40230,38225,36505,35108,34032,33337],
    time: [436,439,443,445,445,444],
    correction: [97,126,168]
  },
  3400: {
    fuel: [41460,39395,37623,36187,35085,34385],
    time: [448,452,456,458,458,458],
    correction: [100,129,175]
  },
  3500: {
    fuel: [42693,40568,38744,37270,36142,35441],
    time: [461,465,469,471,471,471],
    correction: [104,133,183]
  },
  3600: {
    fuel: [43930,41745,39928,38357,37204,36502],
    time: [474,478,482,484,484,484],
    correction: [107,138,190]
  },
  3700: {
    fuel: [45171,42925,41063,39448,38271,37569],
    time: [487,491,495,497,497,497],
    correction: [114,140,198]
  },
  3800: {
    fuel: [46414,44110,42201,40543,39342,38643],
    time: [500,504,508,510,510,510],
    correction: [118,144,205]
  },
  3900: {
    fuel: [47661,45370,43343,41643,40418,39723],
    time: [512,517,521,523,523,523],
    correction: [121,149,213]
  },
  4000: {
    fuel: [48911,46569,44491,42748,41501,40811],
    time: [525,529,534,536,536,536],
    correction: [129,154,220]
  },
  4100: {
    fuel: [50164,47773,45642,43859,42589,41932],
    time: [538,542,547,549,549,549],
    correction: [130,159,227]
  },
  4200: {
    fuel: [51420,48980,46797,44976,43681,43043],
    time: [551,555,560,562,562,562],
    correction: [134,164,234]
  },
  4300: {
    fuel: [52760,50192,47957,46098,44779,44160],
    time: [564,568,573,576,576,575],
    correction: [138,169,241]
  },
  4400: {
    fuel: [54029,51407,49122,47225,45883,45280],
    time: [576,581,586,589,589,588],
    correction: [138,174,248]
  },
  4500: {
    fuel: [55302,52627,50291,48358,46991,46406],
    time: [589,594,599,602,602,600],
    correction: [142,179,256]
  },
  4600: {
    fuel: [56579,53850,51464,49495,48101,47538],
    time: [602,607,612,615,615,613],
    correction: [146,184,263]
  },
  4700: {
    fuel: [57862,55078,52641,50637,49228,48675],
    time: [615,620,625,628,628,626],
    correction: [150,189,268]
  },
  4800: {
    fuel: [59150,56311,53822,51783,50355,49817],
    time: [628,633,638,641,641,639],
    correction: [154,195,276]
  },
  4900: {
    fuel: [60440,57548,55009,52935,51487,50964],
    time: [641,646,651,654,654,652],
    correction: [159,200,283]
  },
  5000: {
    fuel: [61736,58789,56200,54092,52624,52117],
    time: [653,659,664,667,667,665],
    correction: [163,206,290]
  },
  5100: {
    fuel: [63035,60034,57396,55255,53768,53275],
    time: [666,672,677,680,680,678],
    correction: [168,211,300]
  },
  5200: {
    fuel: [64338,61284,58596,56423,54919,54439],
    time: [679,685,690,693,693,691],
    correction: [172,217,309]
  },
  5300: {
    fuel: [65645,62539,59801,57597,56076,55609],
    time: [692,698,703,707,707,704],
    correction: [177,222,318]
  }
});
/**
 * OPERDAT — A330-202 TRIP FUEL
 * Mach .80 — CF6-80E1A4
 *
 * Reference landing weight: 140000 kg
 * ISA — Normal Air Conditioning — Anti-Ice OFF
 *
 * NOT FOR OPERATIONAL USE.
 */

export function calculateA330TripFuel({
  airDistance,
  cruiseLevel,
  estimatedLandingWeight
} = {}) {

  const inputs = [
    airDistance,
    cruiseLevel,
    estimatedLandingWeight
  ];

  if (
    inputs.some(
      value => value == null ||
        String(value).trim() === ''
    )
  ) {
    return null;
  }

  const distance = Number(airDistance);
  const level = Number(cruiseLevel);
  const landingWeight = Number(estimatedLandingWeight);

  const referenceWeight =
    A330_TRAINING_REFERENCE.referenceLandingWeightKg;

  if (
    ![distance, level, landingWeight]
      .every(Number.isFinite) ||
    distance < 200 ||
    distance > 5300 ||
    landingWeight <
      A330_TRAINING_REFERENCE.dryOperatingWeightKg ||
    landingWeight >
      A330_TRAINING_REFERENCE.maxLandingWeightKg
  ) {
    return null;
  }

  // Select cruise flight level
  const levelIndex =
    A330_FLIGHT_LEVELS.indexOf(level);

  if (levelIndex === -1) {
    return null;
  }

  // Fuel correction groups:
  // FL310 / FL330 = 0
  // FL350 / FL370 = 1
  // FL390 / FL410 = 2

  const correctionIndex =
    Math.floor(levelIndex / 2);

  const distances = Object.keys(A330_TRIP_M80)
    .map(Number)
    .sort((a, b) => a - b);

  const lowerDistance = distances
    .filter(d => d <= distance)
    .at(-1);

  const upperDistance = distances
    .find(d => d >= distance);

  const lowerRow = A330_TRIP_M80[lowerDistance];
  const upperRow = A330_TRIP_M80[upperDistance];

  if (!lowerRow || !upperRow) {
    return null;
  }

  const lowerFuel = lowerRow.fuel[levelIndex];
  const upperFuel = upperRow.fuel[levelIndex];

  const lowerTime = lowerRow.time[levelIndex];
  const upperTime = upperRow.time[levelIndex];

  const lowerCorrection =
    lowerRow.correction[correctionIndex];

  const upperCorrection =
    upperRow.correction[correctionIndex];

  if (
    ![
      lowerFuel,
      upperFuel,
      lowerTime,
      upperTime,
      lowerCorrection,
      upperCorrection
    ].every(Number.isFinite)
  ) {
    return null;
  }

  // Reference trip fuel
  const referenceTripFuel = a330Interpolate(
    distance,
    lowerDistance,
    upperDistance,
    lowerFuel,
    upperFuel
  );

  // Trip time
  const tripTime = a330Interpolate(
    distance,
    lowerDistance,
    upperDistance,
    lowerTime,
    upperTime
  );

  // Fuel correction per 1000 kg
  const fuelCorrectionPer1000Kg = a330Interpolate(
    distance,
    lowerDistance,
    upperDistance,
    lowerCorrection,
    upperCorrection
  );

  // Landing weight difference
  const landingWeightDifference =
    landingWeight - referenceWeight;

  // Fuel adjustment
  const fuelAdjustment =
    (landingWeightDifference / 1000) *
    fuelCorrectionPer1000Kg;

  // Corrected trip fuel
  const tripFuel = Math.round(
    referenceTripFuel + fuelAdjustment
  );

  if (
    !Number.isFinite(tripFuel) ||
    tripFuel <= 0
  ) {
    return null;
  }

  return {
    airDistance: distance,
    cruiseLevel: level,
    estimatedLandingWeight: landingWeight,

    referenceLandingWeight: referenceWeight,
    landingWeightDifference,

    referenceTripFuel:
      Math.round(referenceTripFuel),

    fuelCorrectionPer1000Kg,

    fuelAdjustment:
      Math.round(fuelAdjustment),

    tripFuel,

    estimatedTripTimeMinutes:
      Math.round(tripTime),

    mach: 0.80,

    model: 'A330-202 M.80 FLIGHT PLANNING TRAINING',

    simulated: true,
    operationalUse: false
  };
}
/**
 * A330-200 CF6-80E1A4
 * ALTERNATE FLIGHT PLANNING — LRC
 *
 * Source: JAI FCOM — PDF page 334
 * Reference landing weight: 140000 kg
 * Go-around and VMC approach included.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

const A330_ALTERNATE_LOW_LEVELS = [
  100, 120, 140, 160, 180, 200
];

const A330_ALTERNATE_LOW = {
  50: {
    fuel: [1527,null,null,null,null,null],
    time: [14,null,null,null,null,null],
    correction: [3,null,null]
  },
  100: {
    fuel: [2253,2228,2227,2233,2245,2262],
    time: [25,25,24,24,23,23],
    correction: [5,5,5]
  },
  150: {
    fuel: [2981,2930,2905,2887,2877,2875],
    time: [35,35,34,33,33,32],
    correction: [7,7,8]
  },
  200: {
    fuel: [3710,3634,3585,3543,3511,3489],
    time: [45,45,44,43,42,41],
    correction: [10,10,10]
  },
  250: {
    fuel: [4440,4340,4266,4201,4147,4105],
    time: [56,55,54,53,52,50],
    correction: [12,12,12]
  },
  300: {
    fuel: [5173,5048,4949,4860,4784,4723],
    time: [66,65,63,62,61,59],
    correction: [14,14,15]
  },
  350: {
    fuel: [5907,5757,5634,5520,5423,5342],
    time: [77,75,73,72,70,68],
    correction: [17,17,17]
  },
  400: {
    fuel: [6643,6468,6319,6182,6063,5962],
    time: [87,85,83,81,80,77],
    correction: [19,19,19]
  },
  450: {
    fuel: [7382,7181,7007,6846,6705,6583],
    time: [97,95,93,91,89,86],
    correction: [21,21,22]
  },
  500: {
    fuel: [8122,7895,7695,7511,7348,7205],
    time: [108,105,102,101,99,95],
    correction: [24,24,24]
  },
  550: {
    fuel: [8863,8611,8386,8177,7993,7829],
    time: [118,115,112,110,108,104],
    correction: [26,26,27]
  },
  600: {
    fuel: [9607,9328,9077,8846,8639,8454],
    time: [128,125,122,120,117,113],
    correction: [29,29,29]
  },
  650: {
    fuel: [10353,10048,9771,9515,9287,9080],
    time: [138,134,132,129,126,122],
    correction: [31,31,31]
  },
  700: {
    fuel: [11100,10769,10466,10187,9937,9708],
    time: [148,144,141,139,136,131],
    correction: [34,34,34]
  },
  750: {
    fuel: [11849,11491,11162,10860,10588,10337],
    time: [158,154,151,148,145,140],
    correction: [36,36,36]
  },
  800: {
    fuel: [12601,12216,11860,11534,11241,10967],
    time: [168,164,161,158,154,149],
    correction: [38,38,39]
  },
  850: {
    fuel: [13354,12942,12559,12210,11895,11599],
    time: [178,174,170,167,163,158],
    correction: [41,41,41]
  },
  900: {
    fuel: [14109,13670,13260,12888,12551,12232],
    time: [188,183,180,177,172,167],
    correction: [43,43,43]
  },
  950: {
    fuel: [14865,14400,13963,13567,13209,12866],
    time: [198,193,190,186,182,176],
    correction: [46,46,46]
  },
  1000: {
    fuel: [15623,15131,14667,14248,13868,13502],
    time: [208,203,199,196,191,185],
    correction: [48,48,48]
  },
  1050: {
    fuel: [16382,15863,15373,14930,14529,14139],
    time: [218,213,209,205,200,193],
    correction: [51,51,51]
  },
  1100: {
    fuel: [17144,16597,16081,15614,15192,14777],
    time: [228,222,219,214,209,202],
    correction: [53,53,53]
  },
  1150: {
    fuel: [17907,17332,16790,16298,15855,15417],
    time: [238,232,228,224,218,211],
    correction: [56,55,55]
  },
  1200: {
    fuel: [18672,18070,17500,16984,16520,16058],
    time: [248,242,238,233,227,220],
    correction: [58,58,58]
  }
};
/**
 * A330 — ALTERNATE PLANNING
 * High flight levels — LRC
 * Source: JAI FCOM — PDF page 335
 */

const A330_ALTERNATE_HIGH_LEVELS = [
  230, 270, 310, 350, 390
];

const A330_ALTERNATE_HIGH = {
  150: {
    fuel: [2880,2913,null,null,null],
    time: [31,30,null,null,null],
    correction: [8,null,null]
  },
  200: {
    fuel: [3463,3459,3484,3508,null],
    time: [40,38,36,36,null],
    correction: [10,11,null]
  },
  250: {
    fuel: [4048,4007,3998,3992,4000],
    time: [48,46,44,43,42],
    correction: [12,13,14]
  },
  300: {
    fuel: [4633,4555,4513,4478,4460],
    time: [57,54,52,50,49],
    correction: [14,15,16]
  },
  350: {
    fuel: [5220,5104,5029,4964,4921],
    time: [66,62,59,57,55],
    correction: [17,18,18]
  },
  400: {
    fuel: [5808,5655,5546,5451,5383],
    time: [74,71,67,64,62],
    correction: [19,20,20]
  },
  450: {
    fuel: [6398,6207,6064,5940,5847],
    time: [83,79,74,71,69],
    correction: [21,22,23]
  },
  500: {
    fuel: [6988,6760,6584,6429,6311],
    time: [91,87,82,78,75],
    correction: [23,24,25]
  },
  550: {
    fuel: [7580,7315,7104,6919,6776],
    time: [100,95,89,85,82],
    correction: [26,26,27]
  },
  600: {
    fuel: [8173,7870,7626,7411,7242],
    time: [109,103,97,92,88],
    correction: [28,29,29]
  },
  650: {
    fuel: [8768,8427,8149,7904,7709],
    time: [117,111,104,99,95],
    correction: [30,31,31]
  },
  700: {
    fuel: [9364,8985,8673,8398,8177],
    time: [126,119,111,106,102],
    correction: [33,33,34]
  },
  750: {
    fuel: [9961,9545,9198,8892,8646],
    time: [134,127,119,114,108],
    correction: [35,35,36]
  },
  800: {
    fuel: [10559,10105,9724,9388,9116],
    time: [143,135,126,120,115],
    correction: [37,38,38]
  },
  850: {
    fuel: [11159,10667,10251,9885,9587],
    time: [151,143,134,127,121],
    correction: [39,40,40]
  },
  900: {
    fuel: [11760,11230,10779,10383,10059],
    time: [160,151,141,134,128],
    correction: [42,42,43]
  },
  950: {
    fuel: [12363,11795,11309,10883,10532],
    time: [168,159,148,141,135],
    correction: [44,44,45]
  },
  1000: {
    fuel: [12966,12360,11839,11383,11006],
    time: [177,167,156,148,141],
    correction: [46,47,47]
  },
  1050: {
    fuel: [13571,12927,12371,11884,11481],
    time: [185,175,163,155,148],
    correction: [49,49,49]
  },
  1100: {
    fuel: [14178,13495,12904,12387,11957],
    time: [194,183,170,162,154],
    correction: [51,51,52]
  },
  1150: {
    fuel: [14786,14065,13439,12890,12435],
    time: [202,191,178,169,161],
    correction: [53,54,54]
  },
  1200: {
    fuel: [15395,14636,13974,13395,12913],
    time: [211,199,185,176,167],
    correction: [56,56,56]
  }
};
/**
 * OPERDAT — A330-202 ALTERNATE FUEL
 * CF6-80E1A4 — Long Range Cruise
 *
 * Reference landing weight: 140000 kg
 * Go-around and approach fuel included.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

export function calculateA330AlternateFuel({
  airDistance,
  cruiseLevel,
  estimatedLandingWeight
} = {}) {

  const inputs = [
    airDistance,
    cruiseLevel,
    estimatedLandingWeight
  ];

  if (
    inputs.some(
      value => value == null ||
        String(value).trim() === ''
    )
  ) {
    return null;
  }

  const distance = Number(airDistance);
  const level = Number(cruiseLevel);
  const landingWeight = Number(estimatedLandingWeight);

  const referenceWeight =
    A330_TRAINING_REFERENCE.referenceLandingWeightKg;

  if (
    ![distance, level, landingWeight]
      .every(Number.isFinite) ||
    distance < 50 ||
    distance > 1200 ||
    landingWeight <
      A330_TRAINING_REFERENCE.dryOperatingWeightKg ||
    landingWeight >
      A330_TRAINING_REFERENCE.maxLandingWeightKg
  ) {
    return null;
  }

  // Select the corresponding alternate table.

  let table;
  let levels;

  if (A330_ALTERNATE_LOW_LEVELS.includes(level)) {
    table = A330_ALTERNATE_LOW;
    levels = A330_ALTERNATE_LOW_LEVELS;

  } else if (
    A330_ALTERNATE_HIGH_LEVELS.includes(level)
  ) {
    table = A330_ALTERNATE_HIGH;
    levels = A330_ALTERNATE_HIGH_LEVELS;

  } else {
    return null;
  }

  const levelIndex = levels.indexOf(level);

  const correctionIndex =
    Math.floor(levelIndex / 2);

  const distances = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);

  // No extrapolation outside the selected table.

  if (
    distance < distances[0] ||
    distance > distances.at(-1)
  ) {
    return null;
  }

  const lowerDistance = distances
    .filter(d => d <= distance)
    .at(-1);

  const upperDistance = distances
    .find(d => d >= distance);

  const lowerRow = table[lowerDistance];
  const upperRow = table[upperDistance];

  if (!lowerRow || !upperRow) {
    return null;
  }

  const lowerFuel = lowerRow.fuel[levelIndex];
  const upperFuel = upperRow.fuel[levelIndex];

  const lowerTime = lowerRow.time[levelIndex];
  const upperTime = upperRow.time[levelIndex];

  const lowerCorrection =
    lowerRow.correction[correctionIndex];

  const upperCorrection =
    upperRow.correction[correctionIndex];

  if (
    ![
      lowerFuel,
      upperFuel,
      lowerTime,
      upperTime,
      lowerCorrection,
      upperCorrection
    ].every(Number.isFinite)
  ) {
    return null;
  }

  // Reference alternate fuel.

  const referenceAlternateFuel = a330Interpolate(
    distance,
    lowerDistance,
    upperDistance,
    lowerFuel,
    upperFuel
  );

  // Alternate flight time.

  const alternateTime = a330Interpolate(
    distance,
    lowerDistance,
    upperDistance,
    lowerTime,
    upperTime
  );

  // Fuel correction per 1000 kg.

  const fuelCorrectionPer1000Kg = a330Interpolate(
    distance,
    lowerDistance,
    upperDistance,
    lowerCorrection,
    upperCorrection
  );

  const landingWeightDifference =
    landingWeight - referenceWeight;

  const fuelAdjustment =
    (landingWeightDifference / 1000) *
    fuelCorrectionPer1000Kg;

  const alternateFuel = Math.round(
    referenceAlternateFuel + fuelAdjustment
  );

  if (
    !Number.isFinite(alternateFuel) ||
    alternateFuel <= 0
  ) {
    return null;
  }

  return {
    airDistance: distance,
    cruiseLevel: level,

    estimatedLandingWeight: landingWeight,
    referenceLandingWeight: referenceWeight,
    landingWeightDifference,

    referenceAlternateFuel:
      Math.round(referenceAlternateFuel),

    fuelCorrectionPer1000Kg,

    fuelAdjustment:
      Math.round(fuelAdjustment),

    alternateFuel,

    alternateTimeMinutes:
      Math.round(alternateTime),

    cruiseMode: 'LRC',

    goAroundIncluded: true,
    approachIncluded: true,

    model: 'A330-202 ALTERNATE PLANNING TRAINING',

    simulated: true,
    operationalUse: false
  };
};
/**
 * OPERDAT — A330-202 HOLDING FUEL
 * CF6-80E1A4 — Green Dot Speed
 *
 * Source: JAI FCOM
 * PER-HLD-HLD P 2/2
 * Applicable MSN 0888-0956
 *
 * Fuel flow: KG/H PER ENGINE
 * ISA — CLEAN — NORMAL PACKS
 * ANTI-ICE OFF
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

const A330_HOLDING_ALTITUDES = [
  1500,
  5000,
  10000,
  12000,
  14000,
  16000,
  18000,
  20000,
  25000
];

const A330_HOLDING_FUEL_FLOW = {
  130000: [1725,1684,1646,1635,1628,1623,1621,1619,1620],
  140000: [1837,1797,1765,1758,1752,1749,1749,1745,1748],
  150000: [1949,1918,1889,1882,1879,1879,1875,1873,1880],
  160000: [2065,2037,2013,2010,2009,2006,2003,2002,2018],
  170000: [2185,2158,2141,2139,2138,2134,2133,2133,2161],
  180000: [2305,2283,2271,2270,2266,2265,2264,2266,2307],
  190000: [2426,2409,2403,2399,2396,2396,2397,2402,2460],
  200000: [2551,2537,2532,2529,2529,2529,2532,2545,2611],
  210000: [2678,2668,2662,2661,2661,2663,2672,2691,2763],
  220000: [2806,2801,2794,2794,2795,2800,2816,2840,2917],
  230000: [2937,2933,2928,2928,2931,2942,2964,2993,3080],
  240000: [3069,3065,3062,3064,3070,3089,3115,3151,3246]
};
/**
 * A330 — Holding Fuel Calculation
 *
 * Bilinear interpolation:
 * Aircraft weight / Holding altitude.
 *
 * Fuel flow multiplied by two engines.
 *
 * NOT FOR OPERATIONAL USE.
 */

export function calculateA330HoldingFuel({
  holdingWeight,
  holdingAltitudeFt = 1500,
  holdingTimeMinutes = 30
} = {}) {

  const inputs = [
    holdingWeight,
    holdingAltitudeFt,
    holdingTimeMinutes
  ];

  if (
    inputs.some(
      value => value == null ||
        String(value).trim() === ''
    )
  ) {
    return null;
  }

  const weight = Number(holdingWeight);
  const altitude = Number(holdingAltitudeFt);
  const minutes = Number(holdingTimeMinutes);

  if (
    ![weight, altitude, minutes]
      .every(Number.isFinite) ||
    weight < 130000 ||
    weight > 240000 ||
    altitude < 1500 ||
    altitude > 25000 ||
    minutes < 0 ||
    minutes > 180
  ) {
    return null;
  }

  const weights = Object.keys(
    A330_HOLDING_FUEL_FLOW
  )
    .map(Number)
    .sort((a, b) => a - b);

  // Weight interpolation limits.

  const lowerWeight = weights
    .filter(w => w <= weight)
    .at(-1);

  const upperWeight = weights
    .find(w => w >= weight);

  // Altitude interpolation limits.

  const lowerAltitude = A330_HOLDING_ALTITUDES
    .filter(a => a <= altitude)
    .at(-1);

  const upperAltitude = A330_HOLDING_ALTITUDES
    .find(a => a >= altitude);

  const lowerAltitudeIndex =
    A330_HOLDING_ALTITUDES.indexOf(lowerAltitude);

  const upperAltitudeIndex =
    A330_HOLDING_ALTITUDES.indexOf(upperAltitude);

  const lowerRow =
    A330_HOLDING_FUEL_FLOW[lowerWeight];

  const upperRow =
    A330_HOLDING_FUEL_FLOW[upperWeight];

  // Interpolation by altitude.

  const lowerFuelFlow = a330Interpolate(
    altitude,
    lowerAltitude,
    upperAltitude,
    lowerRow[lowerAltitudeIndex],
    lowerRow[upperAltitudeIndex]
  );

  const upperFuelFlow = a330Interpolate(
    altitude,
    lowerAltitude,
    upperAltitude,
    upperRow[lowerAltitudeIndex],
    upperRow[upperAltitudeIndex]
  );

  // Interpolation by aircraft weight.

  const fuelFlowPerEngine = a330Interpolate(
    weight,
    lowerWeight,
    upperWeight,
    lowerFuelFlow,
    upperFuelFlow
  );

  // Total fuel flow — two engines.

  const totalFuelFlow =
    fuelFlowPerEngine * 2;

  const holdingFuel = Math.round(
    totalFuelFlow * minutes / 60
  );

  return {
    holdingWeight: weight,
    holdingAltitudeFt: altitude,
    holdingTimeMinutes: minutes,

    fuelFlowPerEngineKgHour:
      Math.round(fuelFlowPerEngine),

    holdingFuelFlowKgHour:
      Math.round(totalFuelFlow),

    holdingFuel,

    enginesOperating: 2,
    speedMode: 'GREEN DOT',
    configuration: 'CLEAN',

    model: 'A330-202 HOLDING FUEL TRAINING',

    simulated: true,
    operationalUse: false
  };
};
/**
 * OPERDAT — A330-202 FINAL RESERVE FUEL
 *
 * Iterative mean-weight calculation.
 * 30 minutes holding at Green Dot Speed.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

export function calculateA330FinalReserveFuel({
  finalWeight,
  holdingAltitudeFt = 1500
} = {}) {

  if (
    finalWeight == null ||
    String(finalWeight).trim() === '' ||
    holdingAltitudeFt == null ||
    String(holdingAltitudeFt).trim() === ''
  ) {
    return null;
  }

  const weight = Number(finalWeight);
  const altitude = Number(holdingAltitudeFt);

  if (
    ![weight, altitude].every(Number.isFinite) ||
    weight < 130000 ||
    weight > 240000 ||
    altitude < 1500 ||
    altitude > 25000
  ) {
    return null;
  }

  const reserveTimeMinutes = 30;
  const maxIterations = 20;
  const toleranceKg = 1;

  // Initial fuel estimate.

  const initialHolding = calculateA330HoldingFuel({
    holdingWeight: weight,
    holdingAltitudeFt: altitude,
    holdingTimeMinutes: reserveTimeMinutes
  });

  if (!initialHolding) return null;

  let reserveFuel = initialHolding.holdingFuel;

  // Iterative mean-weight calculation.

  for (
    let iteration = 1;
    iteration <= maxIterations;
    iteration++
  ) {

    const initialWeight = weight + reserveFuel;

    if (initialWeight > 240000) {
      return null;
    }

    const meanWeight =
      weight + reserveFuel / 2;

    const holding = calculateA330HoldingFuel({
      holdingWeight: meanWeight,
      holdingAltitudeFt: altitude,
      holdingTimeMinutes: reserveTimeMinutes
    });

    if (!holding) return null;

    const updatedFuel = holding.holdingFuel;

    const difference = Math.abs(
      updatedFuel - reserveFuel
    );

    if (difference <= toleranceKg) {

      if (weight + updatedFuel > 240000) {
        return null;
      }

      return {
        finalWeight: weight,

        initialHoldingWeight:
          weight + updatedFuel,

        meanHoldingWeight:
          weight + updatedFuel / 2,

        holdingAltitudeFt: altitude,

        finalReserveFuel: updatedFuel,

        finalReserveTimeMinutes:
          reserveTimeMinutes,

        holdingFuelFlowKgHour:
          holding.holdingFuelFlowKgHour,

        iterations: iteration,

        convergenceDifferenceKg: difference,

        converged: true,

        model:
          'A330-202 FINAL RESERVE TRAINING',

        simulated: true,
        operationalUse: false
      };
    }

    reserveFuel = updatedFuel;
  }

  // No convergence.

  return null;
};
/**
 * OPERDAT — A330-202 ALTERNATE AIR DISTANCE
 *
 * Source: JAI FCOM
 * PER-OPD-CON-AEO P 5/6 and P 6/6
 *
 * Long Range Speed — All Engines Operative
 *
 * Positive wind = Tailwind
 * Negative wind = Headwind
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

const A330_LRC_WIND_COMPONENTS = [
  150, 100, 50, 0, -50, -100, -150
];

// LONG RANGE SPEED UP TO FL250

const A330_LRC_LOW_AIR_DISTANCE = {
  10:    [7,8,9,10,12,14,17],
  20:    [14,16,18,20,23,27,33],
  30:    [22,24,27,30,35,41,50],
  40:    [29,32,35,40,46,54,66],
  50:    [36,40,44,50,58,68,83],
  100:   [72,79,88,100,115,136,165],
  200:   [143,158,177,200,230,271,330],
  300:   [215,238,265,300,345,407,495],
  400:   [287,317,354,400,461,543,660],
  500:   [359,396,442,500,576,678,825],
  1000:  [717,792,884,1000,1151,1357,1651],
  1500:  [1076,1188,1326,1500,1727,2035,2476],
  2000:  [1434,1584,1768,2000,2303,2713,3302],
  2500:  [1793,1980,2210,2500,2878,3391,4127],
  3000:  [2152,2376,2652,3000,3454,4070,4953],
  3500:  [2510,2772,3093,3500,4030,4748,5778],
  4000:  [2869,3167,3535,4000,4605,5426,6604],
  4500:  [3227,3563,3977,4500,5181,6105,7429],
  5000:  [3586,3959,4419,5000,5757,6783,8254],
  5500:  [3945,4355,4861,5500,6332,7461,9080],
  6000:  [4303,4751,5303,6000,6908,8139,9905],
  6500:  [4662,5147,5745,6500,7484,8818,10731],
  7000:  [5021,5543,6187,7000,8059,9496,11556],
  7500:  [5379,5939,6629,7500,8635,10174,12382],
  8000:  [5738,6335,7071,8000,9210,10853,13207],
  8500:  [6096,6731,7513,8500,9786,11531,14033],
  9000:  [6455,7127,7955,9000,10362,12209,14858],
  9500:  [6814,7523,8397,9500,10937,12887,15684],
  10000: [7172,7919,8838,10000,11513,13566,16509]
};

// LONG RANGE SPEED ABOVE FL250

const A330_LRC_HIGH_AIR_DISTANCE = {
  10:    [8,8,9,10,11,13,15],
  20:    [15,16,18,20,22,25,29],
  30:    [23,25,27,30,34,38,44],
  40:    [30,33,36,40,45,51,59],
  50:    [38,41,45,50,56,64,74],
  100:   [76,82,90,100,112,127,147],
  200:   [151,165,181,200,224,254,295],
  300:   [227,247,271,300,336,382,442],
  400:   [303,330,361,400,448,509,589],
  500:   [379,412,452,500,560,636,736],
  1000:  [757,824,903,1000,1120,1272,1473],
  1500:  [1136,1236,1355,1500,1680,1908,2209],
  2000:  [1514,1648,1807,2000,2240,2544,2945],
  2500:  [1893,2059,2258,2500,2799,3180,3681],
  3000:  [2271,2471,2710,3000,3359,3817,4418],
  3500:  [2650,2883,3162,3500,3919,4453,5154],
  4000:  [3028,3295,3613,4000,4479,5089,5890],
  4500:  [3407,3707,4065,4500,5039,5725,6627],
  5000:  [3785,4119,4517,5000,5599,6361,7363],
  5500:  [4164,4531,4968,5500,6159,6997,8099],
  6000:  [4542,4943,5420,6000,6719,7633,8836],
  6500:  [4921,5354,5872,6500,7279,8269,9572],
  7000:  [5299,5766,6324,7000,7839,8905,10308],
  7500:  [5678,6178,6775,7500,8398,9541,11044],
  8000:  [6056,6590,7227,8000,8958,10177,11781],
  8500:  [6435,7002,7679,8500,9518,10814,12517],
  9000:  [6813,7414,8130,9000,10078,11450,13253],
  9500:  [7192,7826,8582,9500,10638,12086,13990],
  10000: [7570,8238,9034,10000,11198,12722,14726]
};
/**
 * A330 — Alternate Air Distance LRC
 *
 * Automatic table selection by Flight Level.
 * Bilinear interpolation by distance and wind.
 *
 * NOT FOR OPERATIONAL USE.
 */

export function calculateA330AlternateAirDistance({
  groundDistanceNm,
  averageWind = 0,
  alternateFlightLevel = 200
} = {}) {

  const inputs = [
    groundDistanceNm,
    averageWind,
    alternateFlightLevel
  ];

  if (
    inputs.some(
      value => value == null ||
        String(value).trim() === ''
    )
  ) {
    return null;
  }

  const distance = Number(groundDistanceNm);
  const wind = Number(averageWind);
  const level = Number(alternateFlightLevel);

  if (
    ![distance, wind, level].every(Number.isFinite) ||
    distance < 10 ||
    distance > 10000 ||
    wind < -150 ||
    wind > 150 ||
    level < 100 ||
    level > 390
  ) {
    return null;
  }

  // Automatic LRC table selection.

  const table = level <= 250
    ? A330_LRC_LOW_AIR_DISTANCE
    : A330_LRC_HIGH_AIR_DISTANCE;

  const distances = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);

  const winds = [...A330_LRC_WIND_COMPONENTS]
    .sort((a, b) => a - b);

  // Ground distance interpolation limits.

  const lowerDistance = distances
    .filter(d => d <= distance)
    .at(-1);

  const upperDistance = distances
    .find(d => d >= distance);

  // Wind interpolation limits.

  const lowerWind = winds
    .filter(w => w <= wind)
    .at(-1);

  const upperWind = winds
    .find(w => w >= wind);

  const lowerWindIndex =
    A330_LRC_WIND_COMPONENTS.indexOf(lowerWind);

  const upperWindIndex =
    A330_LRC_WIND_COMPONENTS.indexOf(upperWind);

  // Interpolation by wind.

  const lowerAirDistance = a330Interpolate(
    wind,
    lowerWind,
    upperWind,
    table[lowerDistance][lowerWindIndex],
    table[lowerDistance][upperWindIndex]
  );

  const upperAirDistance = a330Interpolate(
    wind,
    lowerWind,
    upperWind,
    table[upperDistance][lowerWindIndex],
    table[upperDistance][upperWindIndex]
  );

  // Interpolation by ground distance.

  const airDistance = a330Interpolate(
    distance,
    lowerDistance,
    upperDistance,
    lowerAirDistance,
    upperAirDistance
  );

  return Math.round(airDistance);
};
/**
 * OPERDAT — A330-202 CONTINGENCY FUEL
 *
 * Generic training fuel policy:
 * Maximum of 5% Trip Fuel or 5 minutes holding.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

export function calculateA330ContingencyFuel({
  tripFuel,
  estimatedLandingWeight,
  holdingAltitudeFt = 1500
} = {}) {

  const inputs = [
    tripFuel,
    estimatedLandingWeight,
    holdingAltitudeFt
  ];

  if (
    inputs.some(
      value => value == null ||
        String(value).trim() === ''
    )
  ) {
    return null;
  }

  const trip = Number(tripFuel);
  const weight = Number(estimatedLandingWeight);
  const altitude = Number(holdingAltitudeFt);

  if (
    ![trip, weight, altitude].every(Number.isFinite) ||
    trip <= 0
  ) {
    return null;
  }

  const contingencyPercent = 5;
  const minimumHoldingMinutes = 5;

  // Percentage-based contingency.

  const percentageFuel = Math.ceil(
    trip * contingencyPercent / 100
  );

  // Minimum holding contingency.

  const holding = calculateA330HoldingFuel({
    holdingWeight: weight,
    holdingAltitudeFt: altitude,
    holdingTimeMinutes: minimumHoldingMinutes
  });

  if (!holding) return null;

  const minimumHoldingFuel = holding.holdingFuel;

  // Select the greater value.

  const contingencyFuel = Math.max(
    percentageFuel,
    minimumHoldingFuel
  );

  return {
    tripFuel: trip,
    estimatedLandingWeight: weight,
    holdingAltitudeFt: altitude,

    contingencyPercent,
    percentageFuel,

    minimumHoldingMinutes,
    minimumHoldingFuel,

    contingencyFuel,

    limitingCriterion:
      percentageFuel >= minimumHoldingFuel
        ? '5_PERCENT_TRIP'
        : '5_MIN_HOLDING',

    model: 'A330-202 CONTINGENCY FUEL TRAINING',

    simulated: true,
    operationalUse: false
  };
};
/**
 * OPERDAT — A330-202 ALTITUDE CAPABILITY
 *
 * Approximate graphical digitization.
 * ISA <= +10°C.
 *
 * Aircraft and engine applicability unverified.
 * Advisory training model only.
 *
 * NOT FOR OPERATIONAL USE.
 */

const A330_ALTITUDE_CAPABILITY = {
  M80: {
    160000: 410,
    170000: 410,
    180000: 400,
    190000: 389,
    200000: 379,
    210000: 370,
    220000: 362,
    230000: 354,
    240000: 349
  },

  LRC: {
    160000: 410,
    170000: 410,
    180000: 400,
    190000: 389,
    200000: 379,
    210000: 370,
    220000: 360,
    230000: 350,
    240000: 340
  }
};

export function calculateA330AltitudeCapability({
  cruiseWeight,
  cruiseLevel,
  cruiseMode = 'M80',
  isaDeviation = 0
} = {}) {

  const inputs = [
    cruiseWeight,
    cruiseLevel,
    isaDeviation
  ];

  if (
    inputs.some(
      value => value == null ||
        String(value).trim() === ''
    )
  ) {
    return null;
  }

  const weight = Number(cruiseWeight);
  const level = Number(cruiseLevel);
  const isa = Number(isaDeviation);

  const mode = String(cruiseMode)
    .trim()
    .toUpperCase();

  const table = A330_ALTITUDE_CAPABILITY[mode];

  if (
    ![weight, level, isa].every(Number.isFinite) ||
    !table
  ) {
    return null;
  }

  // No extrapolation outside documented range.

  if (
    weight < 160000 ||
    weight > 240000 ||
    level < 100 ||
    level > 410 ||
    isa > 10
  ) {
    return {
      cruiseWeight: weight,
      cruiseLevel: level,
      cruiseMode: mode,
      isaDeviation: isa,

      maxFlightLevel: null,
      cruiseLevelOk: null,

      status: 'ALTITUDE DATA NOT AVAILABLE',

      advisoryOnly: true,
      simulated: true,
      operationalUse: false
    };
  }

  const weights = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);

  const lowerWeight = weights
    .filter(w => w <= weight)
    .at(-1);

  const upperWeight = weights
    .find(w => w >= weight);

  const maxFlightLevel = Math.floor(
    a330Interpolate(
      weight,
      lowerWeight,
      upperWeight,
      table[lowerWeight],
      table[upperWeight]
    )
  );

  const cruiseLevelOk =
    level <= maxFlightLevel;

  return {
    cruiseWeight: weight,
    cruiseLevel: level,
    cruiseMode: mode,
    isaDeviation: isa,

    maxFlightLevel,
    cruiseLevelOk,

    altitudeMarginFt:
      (maxFlightLevel - level) * 100,

    status: cruiseLevelOk
      ? 'CRUISE LEVEL OK'
      : 'CRUISE LEVEL EXCEEDED',

    advisoryOnly: true,

    model:
      'A330-202 ALTITUDE CAPABILITY TRAINING',

    simulated: true,
    operationalUse: false
  };
};
/**
 * OPERDAT — A330-202 COMPLETE FUEL PLAN
 *
 * M.80 Trip Planning
 * LRC Alternate Planning
 * Iterative fuel and weight calculation
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

export function calculateA330FuelPlan({
  departure = 'SAEZ',
  destination = 'SBGR',
  alternate = 'SBKP',

  groundDistance,
  alternateGroundDistance,

  averageWind = 0,
  alternateAverageWind = 0,

  zeroFuelWeight,

  cruiseLevel = 370,
  alternateFlightLevel = 180,

  taxiFuelKg,
  holdingFuelKg = 0,
  extraFuelKg = 0,
  tankeringFuelKg = 0,
  etopsFuelKg = 0,
  ballastFuelKg = 0,
  policyFuelKg = 0,

  isaDeviation = 0

} = {}) {

  const reference = A330_TRAINING_REFERENCE;

  const inputs = [
    groundDistance,
    alternateGroundDistance,
    averageWind,
    alternateAverageWind,
    zeroFuelWeight,
    cruiseLevel,
    alternateFlightLevel,
    taxiFuelKg,
    holdingFuelKg,
    extraFuelKg,
    tankeringFuelKg,
    etopsFuelKg,
    ballastFuelKg,
    policyFuelKg,
    isaDeviation
  ];

  if (
    inputs.some(
      value => value == null ||
        String(value).trim() === ''
    )
  ) {
    return null;
  }

  if (!inputs.map(Number).every(Number.isFinite)) {
    return null;
  }

  const zfw = Number(zeroFuelWeight);
  const taxiFuel = Number(taxiFuelKg);
  const holdingFuel = Number(holdingFuelKg);
  const extraFuel = Number(extraFuelKg);
  const tankeringFuel = Number(tankeringFuelKg);
  const etopsFuel = Number(etopsFuelKg);
  const ballastFuel = Number(ballastFuelKg);
  const policyFuel = Number(policyFuelKg);

  const level = Number(cruiseLevel);
  const alternateLevel = Number(alternateFlightLevel);

  const manualFuelValues = [
    taxiFuel,
    holdingFuel,
    extraFuel,
    tankeringFuel,
    etopsFuel,
    ballastFuel,
    policyFuel
  ];

  if (
    zfw < reference.dryOperatingWeightKg ||
    manualFuelValues.some(value => value < 0)
  ) {
    return null;
  }

  // Additional fuel assumed to remain on board
  // during the nominal flight scenario.

  const additionalFuel =
    extraFuel +
    tankeringFuel +
    etopsFuel +
    ballastFuel +
    policyFuel;

  // ------------------------------------------------
  // 1. TRIP AIR DISTANCE — MACH .80
  // ------------------------------------------------

  const tripDistanceResult =
    calculateA330AirDistance({
      groundDistance: Number(groundDistance),
      averageWind: Number(averageWind)
    });

  if (!tripDistanceResult) return null;

  const airDistance =
    tripDistanceResult.airDistance;

  // ------------------------------------------------
  // 2. ALTERNATE AIR DISTANCE — LRC
  // ------------------------------------------------

  const alternateAirDistance =
    calculateA330AlternateAirDistance({
      groundDistanceNm:
        Number(alternateGroundDistance),

      averageWind:
        Number(alternateAverageWind),

      alternateFlightLevel:
        alternateLevel
    });

  if (
    !Number.isFinite(alternateAirDistance)
  ) {
    return null;
  }

  // ------------------------------------------------
  // 3. ITERATIVE FUEL CALCULATION
  // ------------------------------------------------

  const maxIterations = 30;
  const toleranceKg = 1;

  let tripFuel = 0;
  let contingencyFuel = 0;
  let alternateFuel = 0;
  let finalReserveFuel = 0;

  let tripResult = null;
  let alternateResult = null;
  let reserveResult = null;
  let contingencyResult = null;

  let converged = false;
  let iterations = 0;
  let convergenceDifferenceKg = null;

  for (
    let iteration = 1;
    iteration <= maxIterations;
    iteration++
  ) {

    iterations = iteration;

    // Contingency and additional holding fuel
    // are assumed to be consumed before diversion.
    //
    // Additional manual fuel remains on board.

    const finalWeight =
      zfw + additionalFuel;

    reserveResult =
      calculateA330FinalReserveFuel({
        finalWeight,

        holdingAltitudeFt:
          reference.finalReserveAltitudeFt
      });

    if (!reserveResult) return null;

    const updatedFinalReserveFuel =
      reserveResult.finalReserveFuel;

    // Estimated landing weight at alternate.

    const alternatePlanningLandingWeight =
      zfw +
      updatedFinalReserveFuel +
      additionalFuel;

    alternateResult =
      calculateA330AlternateFuel({
        airDistance: alternateAirDistance,
        cruiseLevel: alternateLevel,

        estimatedLandingWeight:
          alternatePlanningLandingWeight
      });

    if (!alternateResult) return null;

    const updatedAlternateFuel =
      alternateResult.alternateFuel;

    // Estimated landing weight at destination.

    const destinationPlanningLandingWeight =
      zfw +
      contingencyFuel +
      updatedAlternateFuel +
      updatedFinalReserveFuel +
      holdingFuel +
      additionalFuel;

    tripResult =
      calculateA330TripFuel({
        airDistance,
        cruiseLevel: level,

        estimatedLandingWeight:
          destinationPlanningLandingWeight
      });

    if (!tripResult) return null;

    const updatedTripFuel =
      tripResult.tripFuel;

    // Contingency fuel.

    contingencyResult =
      calculateA330ContingencyFuel({
        tripFuel: updatedTripFuel,

        estimatedLandingWeight:
          destinationPlanningLandingWeight,

        holdingAltitudeFt:
          reference.finalReserveAltitudeFt
      });

    if (!contingencyResult) return null;

    const updatedContingencyFuel =
      contingencyResult.contingencyFuel;

    // Check convergence of all fuel components.

    const difference = Math.max(
      Math.abs(updatedTripFuel - tripFuel),

      Math.abs(
        updatedContingencyFuel - contingencyFuel
      ),

      Math.abs(
        updatedAlternateFuel - alternateFuel
      ),

      Math.abs(
        updatedFinalReserveFuel - finalReserveFuel
      )
    );

    tripFuel = updatedTripFuel;
    contingencyFuel = updatedContingencyFuel;
    alternateFuel = updatedAlternateFuel;
    finalReserveFuel = updatedFinalReserveFuel;

    convergenceDifferenceKg = difference;

    if (difference <= toleranceKg) {
      converged = true;
      break;
    }
  }

  if (!converged) return null;

  // ------------------------------------------------
  // 4. REQUIRED FUEL
  // ------------------------------------------------

  const requiredFuel =
    tripFuel +
    contingencyFuel +
    alternateFuel +
    finalReserveFuel +
    holdingFuel;

  // ------------------------------------------------
  // 5. BLOCK FUEL
  // ------------------------------------------------

  const blockFuel =
    requiredFuel +
    taxiFuel +
    additionalFuel;

  const totalFuel = blockFuel;

  const takeoffFuel =
    blockFuel - taxiFuel;

  // ------------------------------------------------
  // 6. REMAINING FUEL
  // ------------------------------------------------

  const destinationRemainingFuel =
    takeoffFuel - tripFuel;

  // Nominal alternate arrival:
  // no contingency or extra holding consumption.

  const alternateRemainingFuel =
    destinationRemainingFuel - alternateFuel;

  // Alternate planning scenario:
  // contingency and additional holding consumed.

  const alternatePlanningRemainingFuel =
    finalReserveFuel + additionalFuel;

  // ------------------------------------------------
  // 7. ESTIMATED WEIGHTS
  // ------------------------------------------------

  const estimatedRampWeight =
    zfw + blockFuel;

  const estimatedTakeoffWeight =
    zfw + takeoffFuel;

  const estimatedLandingWeight =
    zfw + destinationRemainingFuel;

  const estimatedAlternateLandingWeight =
    zfw + alternateRemainingFuel;

  const estimatedAlternatePlanningLandingWeight =
    zfw + alternatePlanningRemainingFuel;

  // ------------------------------------------------
  // 8. RETURN COMPLETE FUEL PLAN
  // ------------------------------------------------

  return {
    departure,
    destination,
    alternate,

    aircraftType: reference.aircraftType,
    engineType: reference.engineType,

    groundDistance: Number(groundDistance),
    alternateGroundDistance:
      Number(alternateGroundDistance),

    averageWind: Number(averageWind),
    alternateAverageWind:
      Number(alternateAverageWind),

    zeroFuelWeight: zfw,

    cruiseLevel: level,
    alternateFlightLevel: alternateLevel,

    isaDeviation: Number(isaDeviation),

    airDistance,
    alternateAirDistance,

    estimatedTripTimeMinutes:
      tripResult.estimatedTripTimeMinutes,

    alternateTimeMinutes:
      alternateResult.alternateTimeMinutes,

    tripFuel,
    contingencyFuel,
    alternateFuel,
    finalReserveFuel,
    holdingFuel,

    taxiFuel,
    extraFuel,
    tankeringFuel,
    etopsFuel,
    ballastFuel,
    policyFuel,

    additionalFuel,
    requiredFuel,
    blockFuel,
    totalFuel,
    takeoffFuel,

    destinationRemainingFuel,
    alternateRemainingFuel,
    alternatePlanningRemainingFuel,

    estimatedRampWeight,
    estimatedTakeoffWeight,
    estimatedLandingWeight,
    estimatedAlternateLandingWeight,
    estimatedAlternatePlanningLandingWeight,

    tripCalculation: tripResult,
    alternateCalculation: alternateResult,
    finalReserveCalculation: reserveResult,
    contingencyCalculation: contingencyResult,

    iterations,
    converged,
    convergenceDifferenceKg,

    model:
      'A330-202 COMPLETE FLIGHT PLANNING TRAINING',

    simulated: true,
    operationalUse: false
  };
};
/**
 * OPERDAT — A330-202 FUEL PLAN VALIDATION
 *
 * Structural weight limits
 * Fuel capacity
 * Fuel balance consistency
 * Iterative convergence
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

export function validateA330FuelPlan(fuelPlan) {

  const reference = A330_TRAINING_REFERENCE;

  const errors = [];
  const warnings = [];

  if (!fuelPlan || typeof fuelPlan !== 'object') {
    return {
      valid: false,
      calculationOk: false,
      allWeightsOk: false,
      fuelCapacityOk: false,
      fuelBalanceOk: false,
      convergenceOk: false,

      status: 'FUEL PLAN NOT AVAILABLE',

      errors: ['FUEL PLAN NOT AVAILABLE'],
      warnings,

      simulated: true,
      operationalUse: false
    };
  }

  const {
    zeroFuelWeight,
    estimatedRampWeight,
    estimatedTakeoffWeight,
    estimatedLandingWeight,
    estimatedAlternateLandingWeight,

    blockFuel,
    totalFuel,
    takeoffFuel,
    requiredFuel,

    tripFuel,
    contingencyFuel,
    alternateFuel,
    finalReserveFuel,
    holdingFuel,
    taxiFuel,
    additionalFuel,

    destinationRemainingFuel,
    alternateRemainingFuel,

    converged,
    convergenceDifferenceKg

  } = fuelPlan;

  const numericValues = [
    zeroFuelWeight,
    estimatedRampWeight,
    estimatedTakeoffWeight,
    estimatedLandingWeight,
    estimatedAlternateLandingWeight,

    blockFuel,
    totalFuel,
    takeoffFuel,
    requiredFuel,

    tripFuel,
    contingencyFuel,
    alternateFuel,
    finalReserveFuel,
    holdingFuel,
    taxiFuel,
    additionalFuel,

    destinationRemainingFuel,
    alternateRemainingFuel,

    convergenceDifferenceKg
  ];

  const calculationOk =
    numericValues.every(
      value =>
        Number.isFinite(value) &&
        value >= 0
    ) &&
    tripFuel > 0 &&
    alternateFuel > 0 &&
    finalReserveFuel > 0;

  if (!calculationOk) {
    return {
      valid: false,
      calculationOk: false,
      allWeightsOk: false,
      fuelCapacityOk: false,
      fuelBalanceOk: false,
      convergenceOk: false,

      status: 'FUEL PLAN CALCULATION ERROR',

      errors: ['INVALID FUEL PLAN VALUES'],
      warnings,

      simulated: true,
      operationalUse: false
    };
  }

  // ---------------------------------------------
  // 1. STRUCTURAL WEIGHT VALIDATION
  // ---------------------------------------------

  const weightChecks = {

    ZFW: {
      actual: zeroFuelWeight,
      limit: reference.maxZeroFuelWeightKg,

      ok:
        zeroFuelWeight >=
          reference.dryOperatingWeightKg &&
        zeroFuelWeight <=
          reference.maxZeroFuelWeightKg
    },

    RAMP: {
      actual: estimatedRampWeight,
      limit: reference.maxRampWeightKg,

      ok:
        estimatedRampWeight <=
          reference.maxRampWeightKg
    },

    TAKEOFF: {
      actual: estimatedTakeoffWeight,
      limit: reference.maxTakeoffWeightKg,

      ok:
        estimatedTakeoffWeight <=
          reference.maxTakeoffWeightKg
    },

    LANDING: {
      actual: estimatedLandingWeight,
      limit: reference.maxLandingWeightKg,

      ok:
        estimatedLandingWeight <=
          reference.maxLandingWeightKg
    },

    ALTERNATE_LANDING: {
      actual: estimatedAlternateLandingWeight,
      limit: reference.maxLandingWeightKg,

      ok:
        estimatedAlternateLandingWeight <=
          reference.maxLandingWeightKg
    }
  };

  for (const check of Object.values(weightChecks)) {

    check.marginKg =
      check.limit - check.actual;

    check.excessKg = Math.max(
      0,
      check.actual - check.limit
    );
  }

  if (
    zeroFuelWeight <
      reference.dryOperatingWeightKg
  ) {
    errors.push('ZFW BELOW DOW');
  }

  if (
    zeroFuelWeight >
      reference.maxZeroFuelWeightKg
  ) {
    errors.push('MZFW EXCEEDED');
  }

  if (!weightChecks.RAMP.ok) {
    errors.push('MRW EXCEEDED');
  }

  if (!weightChecks.TAKEOFF.ok) {
    errors.push('MTOW EXCEEDED');
  }

  if (!weightChecks.LANDING.ok) {
    errors.push('MLW EXCEEDED');
  }

  if (!weightChecks.ALTERNATE_LANDING.ok) {
    errors.push('ALTERNATE MLW EXCEEDED');
  }

  const allWeightsOk =
    Object.values(weightChecks)
      .every(check => check.ok);

  // ---------------------------------------------
  // 2. FUEL CAPACITY VALIDATION
  // ---------------------------------------------

  const fuelCapacityOk =
    blockFuel <= reference.maxFuelCapacityKg;

  const fuelCapacity = {
    actual: blockFuel,
    limit: reference.maxFuelCapacityKg,

    marginKg:
      reference.maxFuelCapacityKg - blockFuel,

    excessKg: Math.max(
      0,
      blockFuel - reference.maxFuelCapacityKg
    ),

    ok: fuelCapacityOk
  };

  if (!fuelCapacityOk) {
    errors.push('FUEL CAPACITY EXCEEDED');
  }

  // ---------------------------------------------
  // 3. FUEL AND WEIGHT BALANCE
  // ---------------------------------------------

  const toleranceKg = 1;

  const matches = (actual, expected) =>
    Math.abs(actual - expected) <= toleranceKg;

  const balanceChecks = {

    REQUIRED_FUEL: matches(
      requiredFuel,
      tripFuel +
      contingencyFuel +
      alternateFuel +
      finalReserveFuel +
      holdingFuel
    ),

    BLOCK_FUEL: matches(
      blockFuel,
      requiredFuel + taxiFuel + additionalFuel
    ),

    TOTAL_FUEL: matches(
      totalFuel,
      blockFuel
    ),

    TAKEOFF_FUEL: matches(
      takeoffFuel,
      blockFuel - taxiFuel
    ),

    DESTINATION_FUEL: matches(
      destinationRemainingFuel,
      takeoffFuel - tripFuel
    ),

    ALTERNATE_FUEL: matches(
      alternateRemainingFuel,
      destinationRemainingFuel - alternateFuel
    ),

    RESERVE_FUEL:
      alternateRemainingFuel >= finalReserveFuel,

    RAMP_WEIGHT: matches(
      estimatedRampWeight,
      zeroFuelWeight + blockFuel
    ),

    TAKEOFF_WEIGHT: matches(
      estimatedTakeoffWeight,
      zeroFuelWeight + takeoffFuel
    ),

    LANDING_WEIGHT: matches(
      estimatedLandingWeight,
      zeroFuelWeight + destinationRemainingFuel
    ),

    ALTERNATE_WEIGHT: matches(
      estimatedAlternateLandingWeight,
      zeroFuelWeight + alternateRemainingFuel
    )
  };

  const fuelBalanceOk =
    Object.values(balanceChecks)
      .every(check => check === true);

  if (!fuelBalanceOk) {
    errors.push('FUEL BALANCE ERROR');
  }

  // ---------------------------------------------
  // 4. CONVERGENCE VALIDATION
  // ---------------------------------------------

  const convergenceOk =
    converged === true &&
    convergenceDifferenceKg <= toleranceKg;

  if (!convergenceOk) {
    errors.push('FUEL PLAN NOT CONVERGED');
  }

  // ---------------------------------------------
  // 5. FINAL VALIDATION
  // ---------------------------------------------

  const valid =
    calculationOk &&
    allWeightsOk &&
    fuelCapacityOk &&
    fuelBalanceOk &&
    convergenceOk;

  return {
    valid,
    calculationOk,
    allWeightsOk,
    fuelCapacityOk,
    fuelBalanceOk,
    convergenceOk,

    weightChecks,
    fuelCapacity,
    balanceChecks,

    errors,
    warnings,

    status: valid
      ? 'FUEL PLAN VALID'
      : errors[0] || 'FUEL PLAN INVALID',

    model:
      'A330-202 FUEL PLAN VALIDATION TRAINING',

    simulated: true,
    operationalUse: false
  };
};
/**
 * OPERDAT — A330-202 COMPLETE FLIGHT PLAN EVALUATION
 *
 * Structural validation and altitude advisory.
 *
 * Takeoff weight used as conservative
 * approximation of initial cruise weight.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

export function evaluateA330FuelPlan(fuelPlan) {

  const validation =
    validateA330FuelPlan(fuelPlan);

  const warnings = [
    ...validation.warnings
  ];

  if (!validation.calculationOk) {

    return {
      ...validation,

      altitudeCapability: null,
      alternateAltitudeCapability: null,

      altitudeStatus: 'NOT AVAILABLE',

      warnings
    };
  }

  // ---------------------------------------------
  // 1. DESTINATION CRUISE ALTITUDE — M.80
  // ---------------------------------------------

  const altitudeCapability =
    calculateA330AltitudeCapability({

      cruiseWeight:
        fuelPlan.estimatedTakeoffWeight,

      cruiseLevel:
        fuelPlan.cruiseLevel,

      cruiseMode: 'M80',

      isaDeviation:
        fuelPlan.isaDeviation ?? 0
    });

  if (
    altitudeCapability?.cruiseLevelOk === false
  ) {

    warnings.push(
      'DESTINATION CRUISE LEVEL EXCEEDED'
    );

  } else if (
    altitudeCapability?.cruiseLevelOk !== true
  ) {

    warnings.push(
      'DESTINATION ALTITUDE DATA NOT AVAILABLE'
    );
  }

  // ---------------------------------------------
  // 2. ALTERNATE CRUISE ALTITUDE — LRC
  // ---------------------------------------------

  const alternateAltitudeCapability =
    calculateA330AltitudeCapability({

      cruiseWeight:
        fuelPlan.estimatedLandingWeight,

      cruiseLevel:
        fuelPlan.alternateFlightLevel,

      cruiseMode: 'LRC',

      isaDeviation:
        fuelPlan.isaDeviation ?? 0
    });

  if (
    alternateAltitudeCapability
      ?.cruiseLevelOk === false
  ) {

    warnings.push(
      'ALTERNATE CRUISE LEVEL EXCEEDED'
    );

  } else if (
    alternateAltitudeCapability
      ?.cruiseLevelOk !== true
  ) {

    warnings.push(
  Number.isFinite(fuelPlan.estimatedLandingWeight) &&
  fuelPlan.estimatedLandingWeight < 160000
    ? 'ALTERNATE ALTITUDE NOT VERIFIED: WEIGHT BELOW TABLE RANGE (160000 KG)'
    : 'ALTERNATE ALTITUDE DATA NOT AVAILABLE'
);
  }

  // ---------------------------------------------
  // 3. ALTITUDE ADVISORY STATUS
  // ---------------------------------------------

  const altitudeExceeded =
    altitudeCapability?.cruiseLevelOk === false ||
    alternateAltitudeCapability
      ?.cruiseLevelOk === false;

  const altitudeDataAvailable =
    altitudeCapability?.cruiseLevelOk === true &&
    alternateAltitudeCapability
      ?.cruiseLevelOk === true;

  const altitudeStatus =
    altitudeExceeded
      ? 'CRUISE LEVEL EXCEEDED'
      : altitudeDataAvailable
        ? 'CRUISE LEVEL OK'
        : 'ALTITUDE DATA NOT AVAILABLE';

  // ---------------------------------------------
  // 4. COMPLETE EVALUATION
  // ---------------------------------------------

  return {

    ...validation,

    altitudeCapability,
    alternateAltitudeCapability,

    altitudeExceeded,
    altitudeDataAvailable,
    altitudeStatus,

    altitudeAdvisoryOnly: true,

    warnings,

    hasWarnings: warnings.length > 0,

    status: !validation.valid
      ? validation.status
      : warnings.length > 0
        ? 'FUEL PLAN VALID WITH ADVISORIES'
        : 'FUEL PLAN VALID',

    model:
      'A330-202 COMPLETE FUEL PLAN EVALUATION',

    simulated: true,
    operationalUse: false
  };
};