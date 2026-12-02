
/**
 * OPERDAT Training
 * Airbus A330-202 - Weight & Balance Engine
 * Generic aircraft: LV-TOO
 *
 * NOT FOR OPERATIONAL USE
 */

// ==========================================
// 1. AIRCRAFT STRUCTURAL WEIGHT LIMITS
// ==========================================

export const A330_WEIGHT_LIMITS = {
  DOW: 120000,
  MZFW: 170000,
  MTOW: 230000,
  MLW: 182000,
  MRW: 230900
};

// ==========================================
// 2. AIRCRAFT GEOMETRY
// ==========================================

export const A330_GEOMETRY = {
  datum: 6.3825,
  mac: 7.270,
  lemac: 31.338,
  referenceArm: 33.1555,
  indexConstant: 1000,
  indexOffset: 100
};

// ==========================================
// 3. PASSENGER CABIN CONFIGURATION
// ==========================================

export const A330_CABIN_CAPACITY = {
  FWD: 24,
  MID: 132,
  AFT: 111,
  TOTAL: 267
};

// ==========================================
// 4. STATION ARMS - METERS
// Provisional training configuration
// ==========================================

export const A330_STATION_ARMS = {
  FWD: 17,
  MID: 29,
  AFT: 43,
  FORWARD_CARGO: 22,
  AFT_CARGO: 42,
  EXTRA_CREW: 9.8,
  FUEL: 33.1555
};

// ==========================================
// 5. ARM TO CG (%MAC)
// ==========================================

export function a330ArmToCG(arm) {
  return (
    (arm - A330_GEOMETRY.lemac) /
    A330_GEOMETRY.mac
  ) * 100;
}

// ==========================================
// 6. CG (%MAC) TO ARM
// ==========================================

export function a330CGToArm(cg) {
  return (
    A330_GEOMETRY.lemac +
    (cg / 100) * A330_GEOMETRY.mac
  );
}

// ==========================================
// 7. WEIGHT AND ARM TO INDEX
// ==========================================

export function a330ArmToIndex(weightKg, arm) {
  return (
    weightKg *
    (arm - A330_GEOMETRY.referenceArm) /
    A330_GEOMETRY.indexConstant
  ) + A330_GEOMETRY.indexOffset;
}

// ==========================================
// 8. INDEX TO ARM
// ==========================================

export function a330IndexToArm(weightKg, index) {
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    throw new Error("Invalid A330 aircraft weight");
  }

  return (
    ((index - A330_GEOMETRY.indexOffset) *
      A330_GEOMETRY.indexConstant) /
    weightKg
  ) + A330_GEOMETRY.referenceArm;
}

// ==========================================
// 9. CG TO INDEX
// ==========================================

export function a330CGToIndex(weightKg, cg) {
  return a330ArmToIndex(
    weightKg,
    a330CGToArm(cg)
  );
}

// ==========================================
// 10. INDEX TO CG
// ==========================================

export function a330IndexToCG(weightKg, index) {
  return a330ArmToCG(
    a330IndexToArm(weightKg, index)
  );
}
 
// ==========================================
// 11. PASSENGER ZONE WEIGHTS AND MOMENTS
// ==========================================

export function calculateA330PassengerBalance({
  fwdKg = 0,
  midKg = 0,
  aftKg = 0
} = {}) {

  const zones = [
    { zone: "FWD", weightKg: fwdKg },
    { zone: "MID", weightKg: midKg },
    { zone: "AFT", weightKg: aftKg }
  ].map(item => {

    if (!Number.isFinite(item.weightKg) || item.weightKg < 0) {
      throw new Error(`Invalid A330 passenger weight: ${item.zone}`);
    }

    const arm = A330_STATION_ARMS[item.zone];

    return {
      ...item,
      arm,
      moment: item.weightKg * arm
    };
  });

  return {
    zones,
    totalWeightKg: zones.reduce(
      (sum, item) => sum + item.weightKg, 0
    ),
    totalMoment: zones.reduce(
      (sum, item) => sum + item.moment, 0
    )
  };
}

// ==========================================
// 12. CARGO WEIGHTS AND MOMENTS
// ==========================================

export function calculateA330CargoBalance({
  forwardCargoKg = 0,
  aftCargoKg = 0
} = {}) {

  const compartments = [
    {
      compartment: "FORWARD_CARGO",
      weightKg: forwardCargoKg
    },
    {
      compartment: "AFT_CARGO",
      weightKg: aftCargoKg
    }
  ].map(item => {

    if (!Number.isFinite(item.weightKg) || item.weightKg < 0) {
      throw new Error(`Invalid A330 cargo weight: ${item.compartment}`);
    }

    const arm = A330_STATION_ARMS[item.compartment];

    return {
      ...item,
      arm,
      moment: item.weightKg * arm
    };
  });

  return {
    compartments,
    totalWeightKg: compartments.reduce(
      (sum, item) => sum + item.weightKg, 0
    ),
    totalMoment: compartments.reduce(
      (sum, item) => sum + item.moment, 0
    )
  };
}

// ==========================================
// 13. ZERO FUEL WEIGHT AND BALANCE
// ==========================================

export function calculateA330ZeroFuelBalance({
  dowKg = A330_WEIGHT_LIMITS.DOW,
  doi = 100,
  fwdKg = 0,
  midKg = 0,
  aftKg = 0,
  forwardCargoKg = 0,
  aftCargoKg = 0,
  extraCrewKg = 0,
extraCateringKg = 0
} = {}) {

  if (!Number.isFinite(doi)) {
    throw new Error("Invalid A330 DOI");
  }

  if (!Number.isFinite(extraCrewKg) || extraCrewKg < 0) {
    throw new Error("Invalid A330 extra crew weight");
  }

  const dowArm = a330IndexToArm(dowKg, doi);
  const dowMoment = dowKg * dowArm;

  const passengers = calculateA330PassengerBalance({
    fwdKg,
    midKg,
    aftKg
  });

  const cargo = calculateA330CargoBalance({
    forwardCargoKg,
    aftCargoKg
  });

  const extraCrewMoment =
    extraCrewKg * A330_STATION_ARMS.EXTRA_CREW;
if (!Number.isFinite(extraCateringKg) || extraCateringKg < 0) {
  throw new Error("Invalid A330 extra catering weight");
}

const extraCateringMoment =
  extraCateringKg * A330_GEOMETRY.referenceArm;
  const payloadKg =
    passengers.totalWeightKg +
    cargo.totalWeightKg;

 const zfwKg =
  dowKg +
  extraCrewKg +
  extraCateringKg +
  payloadKg;

const zfwMoment =
  dowMoment +
  passengers.totalMoment +
  cargo.totalMoment +
  extraCrewMoment +
  extraCateringMoment;
  const zfwArm = zfwMoment / zfwKg;

  const zfwCG = a330ArmToCG(zfwArm);

  const zfwIndex = a330ArmToIndex(
    zfwKg,
    zfwArm
  );

  return {
    dowKg,
    doi,
    passengers,
    cargo,
    extraCrewKg,
extraCateringKg,
extraCateringMoment,
effectiveDowKg: dowKg + extraCrewKg + extraCateringKg,
    payloadKg,
    zfwKg,
    zfwMoment,
    zfwArm,
    zfwCG,
    zfwIndex,
    mzfwKg: A330_WEIGHT_LIMITS.MZFW,
    zfwMarginKg: A330_WEIGHT_LIMITS.MZFW - zfwKg,
    zfwWeightOk: zfwKg <= A330_WEIGHT_LIMITS.MZFW
  };
}


// ==========================================
// 14. FUEL WEIGHT AND MOMENT
// Tank-based training model
// NOT FOR OPERATIONAL USE
// ==========================================

export function calculateA330FuelBalance(fuelKg) {

  const distribution =
    calculateA330AutomaticFuelDistribution(fuelKg);

  return {
    fuelKg: distribution.totalFuelKg,
    arm: distribution.fuelArm,
    moment: distribution.totalMoment,
    indexCorrection: distribution.fuelIndexCorrection,
    tanks: distribution.tanks
  };
}

// ==========================================
// 15. COMPLETE FLIGHT WEIGHT AND BALANCE
// ==========================================

export function calculateA330CompleteFlightBalance({
  dowKg = A330_WEIGHT_LIMITS.DOW,
  doi = 100,

  fwdKg = 0,
  midKg = 0,
  aftKg = 0,

  fwdSeats,
  midSeats,
  aftSeats,

  forwardCargoKg = 0,
  aftCargoKg = 0,

extraCrewKg = 0,
extraCateringKg = 0,

rampFuelKg = 0,
  taxiFuelKg = 0,
  tripFuelKg = 0

} = {}) {

  const fuelInputs = {
    rampFuelKg,
    taxiFuelKg,
    tripFuelKg
  };

  for (const [name, value] of Object.entries(fuelInputs)) {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`Invalid A330 fuel input: ${name}`);
    }
  }

  if (taxiFuelKg + tripFuelKg > rampFuelKg) {
    throw new Error("A330 fuel consumption exceeds ramp fuel");
  }

  const zeroFuel = calculateA330ZeroFuelBalance({
    dowKg,
    doi,
    fwdKg,
    midKg,
    aftKg,
    forwardCargoKg,
    aftCargoKg,
extraCrewKg,
extraCateringKg
  });

  const takeoffFuelKg = rampFuelKg - taxiFuelKg;

  const landingFuelKg = takeoffFuelKg - tripFuelKg;

  function calculatePhase(fuelKg, weightLimitKg) {

    const fuel = calculateA330FuelBalance(fuelKg);

    const weightKg = zeroFuel.zfwKg + fuelKg;

    const moment = zeroFuel.zfwMoment + fuel.moment;

    const arm = moment / weightKg;

    const cg = a330ArmToCG(arm);

    const index = a330ArmToIndex(weightKg, arm);

    return {
      fuelKg,
      weightKg,
      moment,
      arm,
      cg,
      index,
      weightLimitKg,
      marginKg: weightLimitKg - weightKg,
      weightOk: weightKg <= weightLimitKg
    };
  }

  const ramp = calculatePhase(
    rampFuelKg,
    A330_WEIGHT_LIMITS.MRW
  );

  const takeoff = calculatePhase(
    takeoffFuelKg,
    A330_WEIGHT_LIMITS.MTOW
  );

  const landing = calculatePhase(
    landingFuelKg,
    A330_WEIGHT_LIMITS.MLW
  );
const cargoValidation = validateA330Cargo({
  forwardCargoKg,
  aftCargoKg
});

const allWeightsOk =
  zeroFuel.zfwWeightOk &&
  ramp.weightOk &&
  takeoff.weightOk &&
  landing.weightOk;
  const cgValidation = validateA330CompleteFlightCG({
  zfwKg: zeroFuel.zfwKg,
  zfwCG: zeroFuel.zfwCG,

  towKg: takeoff.weightKg,
  towCG: takeoff.cg,

  landingWeightKg: landing.weightKg,
  landingCG: landing.cg
});

const allCGOk = cgValidation.allCGOk;
  const passengerDataProvided =
  fwdSeats !== undefined &&
  midSeats !== undefined &&
  aftSeats !== undefined;

const passengerValidation = passengerDataProvided
  ? validateA330Passengers({
      fwdSeats,
      midSeats,
      aftSeats
    })
  : null;

const allPassengersOk =
  passengerValidation?.allPassengersOk ?? false;

return {
  zeroFuel,
  ramp,
  takeoff,
  landing,

  fuelSummary: {
    rampFuelKg,
    taxiFuelKg,
    takeoffFuelKg,
    tripFuelKg,
    landingFuelKg
  },

  allWeightsOk,

  cargoValidation,
  allCargoOk: cargoValidation.allCargoOk,

  cgValidation,
  allCGOk,

  passengerValidation,
  allPassengersOk,

  allLoadOk:
    allWeightsOk &&
    cargoValidation.allCargoOk &&
    allCGOk &&
    allPassengersOk
};
}



// ==========================================
// 16. A330-200 FUEL TANK CAPACITIES
// Source: ARM 03-20-01, Tables 1-4
// Density: 0.785 kg/l
// NOT FOR OPERATIONAL USE
// ==========================================

export const A330_FUEL_CAPACITIES = {
  LEFT_OUTER: 2865,
  RIGHT_OUTER: 2865,
  LEFT_INNER: 32970,
  RIGHT_INNER: 32970,
  CENTER: 32625,
  TRIM: 4891
};

export const A330_MAX_FUEL = Object.values(
  A330_FUEL_CAPACITIES
).reduce((sum, value) => sum + value, 0);

// ==========================================
// 17. FUEL MOMENT TABLES
// [Fuel weight kg, longitudinal moment kg.m]
// ==========================================

export const A330_FUEL_MOMENT_TABLES = {

  OUTER: [
    [0, 0],
    [628, 23619],
    [1413, 53491],
    [2198, 83990],
    [2865, 110538]
  ],

  INNER: [
    [0, 0],
    [8164, 249998],
    [16328, 503066],
    [24806, 773650],
    [32970, 1055732]
  ],

  CENTER: [
    [0, 0],
    [8164, 246765],
    [16328, 490118],
    [24492, 733682],
    [32625, 971397]
  ],

  TRIM: [
    [0, 0],
    [1256, 74045],
    [2512, 148502],
    [3768, 224034],
    [4891, 292934]
  ]
};

// ==========================================
// 18. FUEL MOMENT INTERPOLATION
// ==========================================

export function calculateA330TankMoment(
  tankName,
  fuelKg
) {

  const capacity = A330_FUEL_CAPACITIES[tankName];

  if (capacity === undefined) {
    throw new Error(`Invalid A330 tank: ${tankName}`);
  }

  if (
    !Number.isFinite(fuelKg) ||
    fuelKg < 0 ||
    fuelKg > capacity
  ) {
    throw new Error(
      `A330 fuel outside tank capacity: ${tankName}`
    );
  }

  const tableName = tankName.endsWith("OUTER")
    ? "OUTER"
    : tankName.endsWith("INNER")
      ? "INNER"
      : tankName;

  const table = A330_FUEL_MOMENT_TABLES[tableName];

  for (let i = 0; i < table.length - 1; i++) {

    const [w1, m1] = table[i];
    const [w2, m2] = table[i + 1];

    if (fuelKg >= w1 && fuelKg <= w2) {

      const ratio = (fuelKg - w1) / (w2 - w1);

      return m1 + ratio * (m2 - m1);
    }
  }

  throw new Error("A330 fuel interpolation error");
}

// ==========================================
// 19. A330 FUEL DISTRIBUTION AND BALANCE
// ==========================================

export function calculateA330FuelDistribution({
  LEFT_OUTER = 0,
  RIGHT_OUTER = 0,
  LEFT_INNER = 0,
  RIGHT_INNER = 0,
  CENTER = 0,
  TRIM = 0
} = {}) {

  const distribution = {
    LEFT_OUTER,
    RIGHT_OUTER,
    LEFT_INNER,
    RIGHT_INNER,
    CENTER,
    TRIM
  };

  const tanks = Object.entries(distribution).map(
    ([tankName, fuelKg]) => {

      const moment = calculateA330TankMoment(
        tankName,
        fuelKg
      );

      return {
        tankName,
        fuelKg,
        capacityKg: A330_FUEL_CAPACITIES[tankName],
        moment,
        arm: fuelKg > 0 ? moment / fuelKg : null
      };
    }
  );

  const totalFuelKg = tanks.reduce(
    (sum, tank) => sum + tank.fuelKg, 0
  );

  const totalMoment = tanks.reduce(
    (sum, tank) => sum + tank.moment, 0
  );

  const fuelArm = totalFuelKg > 0
    ? totalMoment / totalFuelKg
    : null;

  const fuelIndexCorrection = (
    totalMoment -
    totalFuelKg * A330_GEOMETRY.referenceArm
  ) / A330_GEOMETRY.indexConstant;

  return {
    tanks,
    totalFuelKg,
    totalMoment,
    fuelArm,
    fuelIndexCorrection,
    maxFuelKg: A330_MAX_FUEL,
    remainingCapacityKg: A330_MAX_FUEL - totalFuelKg
  };
}

// ==========================================
// 20. AUTOMATIC FUEL DISTRIBUTION
// Simplified training model
// NOT FOR OPERATIONAL USE
// ==========================================

export function calculateA330AutomaticFuelDistribution(
  fuelKg
) {

  if (
    !Number.isFinite(fuelKg) ||
    fuelKg < 0 ||
    fuelKg > A330_MAX_FUEL
  ) {
    throw new Error(
      "A330 fuel outside total capacity"
    );
  }

  let remainingFuel = fuelKg;

  // Outer tanks - symmetric distribution

  const outerFuel = Math.min(
    remainingFuel,
    A330_FUEL_CAPACITIES.LEFT_OUTER +
    A330_FUEL_CAPACITIES.RIGHT_OUTER
  );

  remainingFuel -= outerFuel;

  // Inner tanks - symmetric distribution

  const innerFuel = Math.min(
    remainingFuel,
    A330_FUEL_CAPACITIES.LEFT_INNER +
    A330_FUEL_CAPACITIES.RIGHT_INNER
  );

  remainingFuel -= innerFuel;

  // Center tank

  const centerFuel = Math.min(
    remainingFuel,
    A330_FUEL_CAPACITIES.CENTER
  );

  remainingFuel -= centerFuel;

  // Trim tank

  const trimFuel = Math.min(
    remainingFuel,
    A330_FUEL_CAPACITIES.TRIM
  );

  remainingFuel -= trimFuel;

  const result = calculateA330FuelDistribution({
    LEFT_OUTER: outerFuel / 2,
    RIGHT_OUTER: outerFuel / 2,
    LEFT_INNER: innerFuel / 2,
    RIGHT_INNER: innerFuel / 2,
    CENTER: centerFuel,
    TRIM: trimFuel
  });

  return {
    ...result,
    requestedFuelKg: fuelKg,
    unallocatedFuelKg: remainingFuel
  };
}

// ==========================================
// 21. A330 CARGO COMPARTMENT LIMITS
// Source: ARM 09-10-14
// Bulk compartment not enabled
// NOT FOR OPERATIONAL USE
// ==========================================

export const A330_CARGO_LIMITS = {
  FORWARD_CARGO: 18869,
  AFT_CARGO: 15241
};

// ==========================================
// 22. CARGO COMPARTMENT VALIDATION
// ==========================================

export function validateA330Cargo({
  forwardCargoKg = 0,
  aftCargoKg = 0
} = {}) {

  const compartments = {
    FORWARD_CARGO: {
      weightKg: forwardCargoKg,
      limitKg: A330_CARGO_LIMITS.FORWARD_CARGO
    },

    AFT_CARGO: {
      weightKg: aftCargoKg,
      limitKg: A330_CARGO_LIMITS.AFT_CARGO
    }
  };

  for (const [name, item] of Object.entries(compartments)) {

    if (
      !Number.isFinite(item.weightKg) ||
      item.weightKg < 0
    ) {
      throw new Error(`Invalid A330 cargo: ${name}`);
    }

    item.marginKg = item.limitKg - item.weightKg;

    item.ok = item.marginKg >= 0;

    item.status = item.ok
      ? "OK"
      : "OVER LIMIT";
  }

  return {
    compartments,

    totalCargoKg:
      forwardCargoKg + aftCargoKg,

    maxCargoKg:
      A330_CARGO_LIMITS.FORWARD_CARGO +
      A330_CARGO_LIMITS.AFT_CARGO,

    allCargoOk: Object.values(compartments).every(
      item => item.ok
    )
  };
}

// ==========================================
// 23. PASSENGER CAPACITY VALIDATION
// ==========================================

export function validateA330Passengers({
  fwdSeats = 0,
  midSeats = 0,
  aftSeats = 0
} = {}) {

  const zones = {
    FWD: {
      occupied: fwdSeats,
      capacity: A330_CABIN_CAPACITY.FWD
    },

    MID: {
      occupied: midSeats,
      capacity: A330_CABIN_CAPACITY.MID
    },

    AFT: {
      occupied: aftSeats,
      capacity: A330_CABIN_CAPACITY.AFT
    }
  };

  for (const [name, zone] of Object.entries(zones)) {

    if (
      !Number.isInteger(zone.occupied) ||
      zone.occupied < 0
    ) {
      throw new Error(
        `Invalid A330 occupied seats: ${name}`
      );
    }

    zone.available =
      zone.capacity - zone.occupied;

    zone.ok = zone.available >= 0;

    zone.status = zone.ok
      ? "OK"
      : "OVER CAPACITY";
  }

  const totalOccupied =
    fwdSeats + midSeats + aftSeats;

  return {
    zones,

    totalOccupied,

    totalCapacity: A330_CABIN_CAPACITY.TOTAL,

    availableSeats:
      A330_CABIN_CAPACITY.TOTAL - totalOccupied,

    allPassengersOk: Object.values(zones).every(
      zone => zone.ok
    )
  };
}

// ==========================================
// 24. A330 CG LIMIT INTERPOLATION
// OPERDAT TRAINING
// NOT FOR OPERATIONAL USE
// ==========================================

export function interpolateA330CGLimit(
  points,
  weightKg
) {

  if (!Number.isFinite(weightKg)) {
    throw new Error("Invalid A330 envelope weight");
  }

  if (!Array.isArray(points) || points.length < 2) {
    throw new Error("Invalid A330 envelope points");
  }

  const minWeight = points[0][0];

  const maxWeight = points[points.length - 1][0];

  if (
    weightKg < minWeight ||
    weightKg > maxWeight
  ) {
    return null;
  }

  for (let i = 0; i < points.length - 1; i++) {

    const [w1, cg1] = points[i];

    const [w2, cg2] = points[i + 1];

    if (weightKg >= w1 && weightKg <= w2) {

      const fraction =
        (weightKg - w1) / (w2 - w1);

      return cg1 + fraction * (cg2 - cg1);
    }
  }

  return null;
}

// ==========================================
// 25. A330 CG ENVELOPE VALIDATION
// OPERDAT TRAINING
// NOT FOR OPERATIONAL USE
// ==========================================

export function validateA330CG({
  weightKg,
  cg,
  envelope
}) {

  if (
    !Number.isFinite(weightKg) ||
    weightKg <= 0 ||
    !Number.isFinite(cg)
  ) {
    throw new Error("Invalid A330 CG data");
  }

  const forwardLimit = interpolateA330CGLimit(
    envelope.forward,
    weightKg
  );

  const aftLimit = interpolateA330CGLimit(
    envelope.aft,
    weightKg
  );

  if (
    forwardLimit === null ||
    aftLimit === null
  ) {
    return {
      weightKg,
      cg,
      forwardLimit,
      aftLimit,
      cgOk: false,
      status: "WEIGHT OUTSIDE ENVELOPE"
    };
  }

  if (forwardLimit > aftLimit) {
    throw new Error("Invalid A330 envelope limits");
  }

  const forwardMargin = cg - forwardLimit;

  const aftMargin = aftLimit - cg;

  const cgOk =
    forwardMargin >= 0 &&
    aftMargin >= 0;

  let status = "OK";

  if (forwardMargin < 0) {
    status = "FORWARD CG LIMIT";
  } else if (aftMargin < 0) {
    status = "AFT CG LIMIT";
  }

  return {
    weightKg,
    cg,
    forwardLimit,
    aftLimit,
    forwardMargin,
    aftMargin,
    cgOk,
    status
  };
}

// ==========================================
// 26. A330 TRAINING CG ENVELOPES
// Provisional conservative limits
// NOT FOR OPERATIONAL USE
// ==========================================

// A330-202 GENERIC TRAINING CG ENVELOPES
// Approximate graphical limits
// Reference: GFC5-03-0120-001-A215AB
// NOT FOR OPERATIONAL USE

export const A330_CG_ENVELOPES = {

  ZFW: {
    forward: [
      [116000, 17],
      [170000, 17]
    ],

    aft: [
      [116000, 42],
      [170000, 39]
    ]
  },

  TAKEOFF: {
    forward: [
      [116000, 18],
      [210000, 18],
      [230000, 21]
    ],

    aft: [
      [116000, 33],
      [170000, 38],
      [182000, 38],
      [210000, 37],
      [230000, 37]
    ]
  },

  LANDING: {
    forward: [
      [116000, 18],
      [182000, 18]
    ],

    aft: [
      [116000, 41],
      [170000, 38],
      [182000, 38]
    ]
  }
};

// ==========================================
// 27. COMPLETE FLIGHT CG VALIDATION
// OPERDAT TRAINING
// NOT FOR OPERATIONAL USE
// ==========================================

export function validateA330CompleteFlightCG({
  zfwKg,
  zfwCG,
  towKg,
  towCG,
  landingWeightKg,
  landingCG
}) {

  const ZFW = validateA330CG({
    weightKg: zfwKg,
    cg: zfwCG,
    envelope: A330_CG_ENVELOPES.ZFW
  });

  const TAKEOFF = validateA330CG({
    weightKg: towKg,
    cg: towCG,
    envelope: A330_CG_ENVELOPES.TAKEOFF
  });

  const LANDING = validateA330CG({
    weightKg: landingWeightKg,
    cg: landingCG,
    envelope: A330_CG_ENVELOPES.LANDING
  });

  const allCGOk =
    ZFW.cgOk &&
    TAKEOFF.cgOk &&
    LANDING.cgOk;

  return {
    ZFW,
    TAKEOFF,
    LANDING,
    allCGOk,
    status: allCGOk
      ? "OK"
      : "CG OUT OF LIMITS"
  };
}
// A330 TAKEOFF TRIM
// Training reference: GCL5-00-0007-001-A200AA

export function calculateA330Trim(takeoffCG) {

  if (
    !Number.isFinite(takeoffCG) ||
    takeoffCG < 21 ||
    takeoffCG > 35
  ) {
    return NaN
  }

  return (35 - takeoffCG) / 2
}