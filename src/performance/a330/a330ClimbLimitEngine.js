
/**
 * OPERDAT — A330-202
 * FIRST AND SECOND SEGMENT CLIMB LIMITS
 *
 * Illustrative instructional performance model.
 * Not derived from certified Airbus performance tables.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

const CLIMB_DATA = {
  '1+F': {
    firstSegment: {
      referenceWeightKg: 221000,
      temperatureFactorKgPerC: 350,
      altitudeFactorKgPer1000Ft: 2200
    },
    secondSegment: {
      referenceWeightKg: 225000,
      temperatureFactorKgPerC: 420,
      altitudeFactorKgPer1000Ft: 2700
    }
  },

  '2': {
    firstSegment: {
      referenceWeightKg: 218000,
      temperatureFactorKgPerC: 380,
      altitudeFactorKgPer1000Ft: 2400
    },
    secondSegment: {
      referenceWeightKg: 223000,
      temperatureFactorKgPerC: 450,
      altitudeFactorKgPer1000Ft: 2900
    }
  },

  '3': {
    firstSegment: {
      referenceWeightKg: 214000,
      temperatureFactorKgPerC: 400,
      altitudeFactorKgPer1000Ft: 2600
    },
    secondSegment: {
      referenceWeightKg: 220000,
      temperatureFactorKgPerC: 480,
      altitudeFactorKgPer1000Ft: 3100
    }
  }
};

const SEGMENTS = {
  FIRST_SEGMENT: {
    key: 'firstSegment',
    label: 'FIRST SEGMENT CLIMB LIMIT',
    requiredGradientPercent: 0
  },
  SECOND_SEGMENT: {
    key: 'secondSegment',
    label: 'SECOND SEGMENT CLIMB LIMIT',
    requiredGradientPercent: 2.4
  }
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

export function calculateA330ClimbLimit({
  segment,
  flaps = '2',
  oatC,
  pressureAltitudeFt,
  packsOff = false,
  engineAntiIce = false,
  wingAntiIce = false
}) {
  const selectedSegment = SEGMENTS[segment];
  const selectedConfiguration = CLIMB_DATA[String(flaps)];

  if (!selectedSegment) {
    throw new Error('Unsupported climb segment');
  }

  if (!selectedConfiguration) {
    throw new Error('Unsupported A330 takeoff configuration');
  }

  const oat = requiredNumber(oatC, 'OAT');
  const altitude = requiredNumber(
    pressureAltitudeFt,
    'Pressure Altitude'
  );

  if (oat < -20 || oat > 55) {
    throw new Error('OAT outside climb model range');
  }

  if (altitude < -1000 || altitude > 10000) {
    throw new Error(
      'Pressure Altitude outside climb model range'
    );
  }

  if (wingAntiIce && !engineAntiIce) {
    throw new Error(
      'Wing Anti-Ice requires Engine Anti-Ice'
    );
  }

  const config = selectedConfiguration[selectedSegment.key];

  const temperatureCorrectionKg =
    -(oat - 15) * config.temperatureFactorKgPerC;

  const altitudeCorrectionKg =
    -(altitude / 1000) *
    config.altitudeFactorKgPer1000Ft;

  const packsCorrectionKg = packsOff ? 1200 : 0;

  const antiIceCorrectionKg = wingAntiIce
    ? -4200
    : engineAntiIce
      ? -1700
      : 0;

  const referenceWeightKg =
    config.referenceWeightKg +
    temperatureCorrectionKg +
    altitudeCorrectionKg;

  const correctionKg =
    packsCorrectionKg + antiIceCorrectionKg;

  const climbLimitWeightKg =
    referenceWeightKg + correctionKg;

  return {
    aircraft: 'A330-202',
    calculation: segment,
    label: selectedSegment.label,
    flaps: String(flaps),

    oatC: oat,
    pressureAltitudeFt: altitude,

    requiredGradientPercent:
      selectedSegment.requiredGradientPercent,

    referenceWeightKg:
      Math.round(referenceWeightKg),

    correctionKg:
      Math.round(correctionKg),

    climbLimitWeightKg:
      Math.round(climbLimitWeightKg),

    corrections: {
      temperatureCorrectionKg,
      altitudeCorrectionKg,
      packsCorrectionKg,
      antiIceCorrectionKg
    },

    status: 'TRAINING_ONLY',
    dataBasis: 'ILLUSTRATIVE_PARAMETRIC_MODEL'
  };
}

export function calculateA330FirstSegment(inputs) {
  return calculateA330ClimbLimit({
    ...inputs,
    segment: 'FIRST_SEGMENT'
  });
}

export function calculateA330SecondSegment(inputs) {
  return calculateA330ClimbLimit({
    ...inputs,
    segment: 'SECOND_SEGMENT'
  });
}
