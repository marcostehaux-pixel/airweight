
/**
 * OPERDAT — A330-202
 * Takeoff performance configuration.
 *
 * TRAINING ONLY — NOT FOR OPERATIONAL USE.
 */

export const A330_TAKEOFF_CONFIG = {
  aircraft: 'A330-202',

  takeoffConfigurations: ['1+F', '2', '3'],

  runwayConditions: ['DRY', 'WET'],

  packs: ['ON', 'OFF'],

  antiIce: ['OFF', 'ENGINE', 'ENGINE + WING'],

  limits: {
    structural: {
      label: 'STRUCTURAL MTOW',
      code: 'STRUCTURAL'
    },

    firstSegment: {
      label: 'FIRST SEGMENT CLIMB LIMIT',
      code: 1
    },

    secondSegment: {
      label: 'SECOND SEGMENT CLIMB LIMIT',
      code: 2
    },

    field: {
      label: 'FIELD LIMIT',
      code: 3
    },

    obstacles: {
      label: 'OBSTACLE LIMIT',
      code: 4
    },

    tireSpeed: {
      label: 'TIRE SPEED LIMIT',
      code: 5
    },

    brakeEnergy: {
      label: 'BRAKE ENERGY LIMIT',
      code: 6
    },

    computation: {
      label: 'MAXIMUM COMPUTATION WEIGHT',
      code: 7
    },

    finalTakeoff: {
      label: 'FINAL TAKEOFF CLIMB LIMIT',
      code: 8
    },

    vmu: {
      label: 'VMU LIMIT',
      code: 9
    }
  }
};

/**
 * Reference data will be populated and validated
 * separately for each performance limitation.
 *
 * No operational or simulated weights are assumed here.
 */
export const A330_PERFORMANCE_TABLES = {
  field: null,
  firstSegment: null,
  secondSegment: null,
  obstacles: null,
  tireSpeed: null,
  brakeEnergy: null,
  computation: null,
  finalTakeoff: null,
  vmu: null
};
