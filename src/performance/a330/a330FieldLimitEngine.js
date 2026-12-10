
/**
 * OPERDAT — A330-202
 * FIELD LIMIT
 *
 * Parametric instructional model.
 * Coefficients are illustrative, not Airbus FCOM data.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

const CONFIG = {
  '1+F': {
    referenceWeightKg: 215000,
    referenceToraM: 3000,
    runwayFactorKgPerM: 35,
    temperatureFactorKgPerC: 420,
    altitudeFactorKgPer1000Ft: 2400
  },
  '2': {
    referenceWeightKg: 220000,
    referenceToraM: 3000,
    runwayFactorKgPerM: 39,
    temperatureFactorKgPerC: 440,
    altitudeFactorKgPer1000Ft: 2600
  },
  '3': {
    referenceWeightKg: 217000,
    referenceToraM: 3000,
    runwayFactorKgPerM: 36,
    temperatureFactorKgPerC: 460,
    altitudeFactorKgPer1000Ft: 2700
  }
};

function finiteNumber(value, label) {
  if (value === '' || value === null || value === undefined) {
    throw new Error(`${label} is required`);
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw new Error(`Invalid ${label}`);
  }

  return number;
}

export function calculateA330FieldLimit({
  flaps = '2',
  runwayCondition = 'DRY',
  toraM,
  oatC,
  pressureAltitudeFt,
  windComponentKt = 0,
  slopePercent = 0,
  packsOff = false,
  engineAntiIce = false,
  wingAntiIce = false
}) {
  const config = CONFIG[String(flaps)];

  if (!config) {
    throw new Error('Unsupported A330 takeoff configuration');
  }

  if (!['DRY', 'WET'].includes(runwayCondition)) {
    throw new Error('Unsupported runway condition');
  }

  const tora = finiteNumber(toraM, 'TORA');
  const oat = finiteNumber(oatC, 'OAT');
  const altitude = finiteNumber(
    pressureAltitudeFt,
    'Pressure Altitude'
  );
  const wind = finiteNumber(
    windComponentKt,
    'Wind Component'
  );
  const slope = finiteNumber(
    slopePercent,
    'Runway Slope'
  );

  if (tora < 1500 || tora > 5000) {
    throw new Error('TORA outside model range (1500–5000 m)');
  }

  if (oat < -20 || oat > 55) {
    throw new Error('OAT outside model range (-20 to 55 °C)');
  }

  if (altitude < -1000 || altitude > 10000) {
    throw new Error(
      'Pressure Altitude outside model range'
    );
  }

  if (wind < -20 || wind > 40) {
    throw new Error('Wind component outside model range');
  }

  if (slope < -2 || slope > 2) {
    throw new Error('Runway slope outside model range');
  }

  if (wingAntiIce && !engineAntiIce) {
    throw new Error(
      'Wing Anti-Ice requires Engine Anti-Ice'
    );
  }

  // Wind convention:
  // Positive = headwind; negative = tailwind.
  const windCorrectionKg =
    wind >= 0 ? wind * 260 : wind * 520;

  // Positive slope = uphill.
  const slopeCorrectionKg = -slope * 4500;

  const runwayCorrectionKg =
    (tora - config.referenceToraM) *
    config.runwayFactorKgPerM;

  // Reference temperature: 15 °C.
  const temperatureCorrectionKg =
    -(oat - 15) * config.temperatureFactorKgPerC;

  const altitudeCorrectionKg =
    -(altitude / 1000) *
    config.altitudeFactorKgPer1000Ft;

  const wetCorrectionKg =
    runwayCondition === 'WET' ? -6000 : 0;

  const packsCorrectionKg =
    packsOff ? 1200 : 0;

  const antiIceCorrectionKg =
    wingAntiIce
      ? -4500
      : engineAntiIce
        ? -1800
        : 0;

  const configurationCorrectionKg =
    packsCorrectionKg + antiIceCorrectionKg;

  const referenceFieldLimitKg =
    config.referenceWeightKg +
    runwayCorrectionKg +
    temperatureCorrectionKg +
    altitudeCorrectionKg +
    windCorrectionKg +
    slopeCorrectionKg +
    wetCorrectionKg;

  const fieldLimitWeightKg =
    referenceFieldLimitKg +
    configurationCorrectionKg;

  return {
    aircraft: 'A330-202',
    calculation: 'FIELD_LIMIT',
    flaps: String(flaps),
    runwayCondition,
    toraM: tora,
    oatC: oat,
    pressureAltitudeFt: altitude,
    windComponentKt: wind,
    slopePercent: slope,

    referenceFieldLimitKg:
      Math.round(referenceFieldLimitKg),

    fieldLimitCorrectionKg:
      Math.round(configurationCorrectionKg),

    fieldLimitWeightKg:
      Math.round(fieldLimitWeightKg),

    corrections: {
      runwayCorrectionKg,
      temperatureCorrectionKg,
      altitudeCorrectionKg,
      windCorrectionKg,
      slopeCorrectionKg,
      wetCorrectionKg,
      packsCorrectionKg,
      antiIceCorrectionKg
    },

    status: 'TRAINING_ONLY',
    dataBasis: 'ILLUSTRATIVE_PARAMETRIC_MODEL'
  };
}
