
/**
 * OPERDAT — A330-202
 * FINAL TAKEOFF CLIMB LIMIT
 *
 * Illustrative instructional model.
 * Not certified Airbus performance data.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

const REFERENCE = {
  weightKg: 226000,
  oatC: 15,
  pressureAltitudeFt: 0,
  temperatureFactorKgPerC: 470,
  altitudeFactorKgPer1000Ft: 3000,
  packsOffCorrectionKg: 1200,
  engineAntiIceCorrectionKg: -1900,
  engineAndWingAntiIceCorrectionKg: -4500
};

function requiredNumber(value, label) {
  if (
    value === '' ||
    value === null ||
    value === undefined
  ) {
    throw new Error(`${label} is required`);
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw new Error(`Invalid ${label}`);
  }

  return number;
}

export function calculateA330FinalTakeoffLimit({
  oatC,
  pressureAltitudeFt,
  packsOff = false,
  engineAntiIce = false,
  wingAntiIce = false
}) {
  const oat = requiredNumber(oatC, 'OAT');
  const altitude = requiredNumber(
    pressureAltitudeFt,
    'Pressure Altitude'
  );

  if (oat < -20 || oat > 55) {
    throw new Error('OAT outside final takeoff model range');
  }

  if (altitude < -1000 || altitude > 10000) {
    throw new Error(
      'Pressure Altitude outside final takeoff model range'
    );
  }

  if (wingAntiIce && !engineAntiIce) {
    throw new Error(
      'Wing Anti-Ice requires Engine Anti-Ice'
    );
  }

  const temperatureCorrectionKg =
    -(oat - REFERENCE.oatC) *
    REFERENCE.temperatureFactorKgPerC;

  const altitudeCorrectionKg =
    -((altitude - REFERENCE.pressureAltitudeFt) / 1000) *
    REFERENCE.altitudeFactorKgPer1000Ft;

  const packsCorrectionKg = packsOff
    ? REFERENCE.packsOffCorrectionKg
    : 0;

  const antiIceCorrectionKg = wingAntiIce
    ? REFERENCE.engineAndWingAntiIceCorrectionKg
    : engineAntiIce
      ? REFERENCE.engineAntiIceCorrectionKg
      : 0;

  const referenceWeightKg =
    REFERENCE.weightKg +
    temperatureCorrectionKg +
    altitudeCorrectionKg;

  const correctionKg =
    packsCorrectionKg + antiIceCorrectionKg;

  return {
    aircraft: 'A330-202',
    calculation: 'FINAL_TAKEOFF_CLIMB',
    label: 'FINAL TAKEOFF CLIMB LIMIT',

    oatC: oat,
    pressureAltitudeFt: altitude,

    requiredGradientPercent: 1.2,

    referenceWeightKg:
      Math.round(referenceWeightKg),

    correctionKg:
      Math.round(correctionKg),

    climbLimitWeightKg:
      Math.round(referenceWeightKg + correctionKg),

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
