import {
  A330_CG_ENVELOPES,
  A330_WEIGHT_LIMITS,
  interpolateA330CGLimit
} from '../utilit/a330WeightbalanceEngine';

const buildPolygon = (phase, maximumWeight) => {
  const envelope = A330_CG_ENVELOPES[phase];

  const minimumWeight = Math.max(
    envelope.forward[0][0],
    envelope.aft[0][0]
  );

  const weights = [
    minimumWeight,
    maximumWeight,
    ...envelope.forward.map(point => point[0]),
    ...envelope.aft.map(point => point[0])
  ]
    .filter(weight =>
      weight >= minimumWeight &&
      weight <= maximumWeight
    )
    .filter((weight, index, array) =>
      array.indexOf(weight) === index
    )
    .sort((a, b) => a - b);

  const forward = weights.map(weight => [
    interpolateA330CGLimit(envelope.forward, weight),
    weight
  ]);

  const aft = [...weights].reverse().map(weight => [
    interpolateA330CGLimit(envelope.aft, weight),
    weight
  ]);

  return [...forward, ...aft];
};

export const a330Envelope = {
  manufacturer: 'AIRBUS',
  model: 'A330-202',

  trainingOnly: true,

  weightLimits: {
    mzfw: A330_WEIGHT_LIMITS.MZFW,
    mtow: A330_WEIGHT_LIMITS.MTOW,
    mlw: A330_WEIGHT_LIMITS.MLW
  },

  chartScale: {
    minWeight: 110000,
    maxWeight: 240000,
    minCg: 10,
    maxCg: 45
  },

  zfwPolygon: buildPolygon(
    'ZFW',
    A330_WEIGHT_LIMITS.MZFW
  ),

  towPolygon: buildPolygon(
    'TAKEOFF',
    A330_WEIGHT_LIMITS.MTOW
  ),

  ldwPolygon: buildPolygon(
    'LANDING',
    A330_WEIGHT_LIMITS.MLW
  )
};