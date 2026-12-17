import React from 'react';

import {
  calculateAirDistance,
  calculateTripFuel,
  calculateLRCTrip,
  calculateAlternateFuel,
  calculateContingencyFuel,
  calculateIterativeHoldingFuel,
  calculateFuelDistribution
} from './flightPlanningEngine.js';
import FuelPlanningSummary from './FuelPlanningSummary.jsx';
import TrainingMissionGenerator from './TrainingMissionGenerator';
import TrainingOFP from './TrainingOFP.jsx';
import {
  findTrainingRoute,
  getAvailableDestinations,
  getAvailableOrigins,
} from './trainingRoutes';
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { supabase } from './lib/supabase';
import TrainingRouteDetails from './TrainingRouteDetails';
import {
  calculateB787FuelPlan,
  calculateB787HoldingFuel
} from './b787FlightPlanningEngine.js';
import {
  A330_TRAINING_REFERENCE,
  calculateA330FuelPlan,
  calculateA330HoldingFuel,
  calculateA330AlternateAirDistance,
  calculateA330AlternateFuel,
  evaluateA330FuelPlan
} from './a330FlightPlanningEngine.js';
export default function FlightPlanning({
  
  passengerAircraft = [],
  cargoAircraft = []
}) {
  console.log('FLIGHT PLANNING COMPONENT LOADED')

console.log('PASSENGER FLEET:', passengerAircraft)

console.log('CARGO FLEET:', cargoAircraft)
  const [selectedRegistration, setSelectedRegistration] =
    React.useState('');
    // OPERDAT TRAINING — GENERATED OFP
const [generatedOFP, setGeneratedOFP] = React.useState(null);
const [ofpInputsChanged, setOfpInputsChanged] = React.useState(false);
const [savingOFP, setSavingOFP] = React.useState(false);
const [ofpSaveError, setOfpSaveError] = React.useState("");
const [pendingOFPSave, setPendingOFPSave] = React.useState(false);
const [flightNumber, setFlightNumber] = React.useState('');
const [departure, setDeparture] = React.useState('');
const [destination, setDestination] = React.useState('');
const [alternate, setAlternate] = React.useState('');
const [zfw, setZfw] = React.useState('');
const [cruiseLevel, setCruiseLevel] = React.useState('');
const [averageWind, setAverageWind] = React.useState('');
const [routeDistance, setRouteDistance] = React.useState('');
const [alternateDistance, setAlternateDistance] = React.useState('');
// OPERDAT TRAINING — A330 ALTERNATE PARAMETERS

const [alternateFlightLevel, setAlternateFlightLevel] =
  React.useState('100');

const [alternateAverageWind, setAlternateAverageWind] =
  React.useState('0');
const [alternateGroundSpeed, setAlternateGroundSpeed] =
  React.useState('');

const [alternateFuelFlow, setAlternateFuelFlow] =
  React.useState('');
  // OPERDAT TRAINING
// Alternate Holding Configuration

const [alternateHoldingTime, setAlternateHoldingTime] =
  React.useState('30');
  // OPERDAT TRAINING — A330 ADDITIONAL HOLDING

const [a330AdditionalHoldingTime, setA330AdditionalHoldingTime] =
  React.useState('0');
// OPERDAT TRAINING
// Taxi / APU Fuel (kg)

const [taxiFuel, setTaxiFuel] = React.useState('');
// OPERDAT TRAINING
// Extra / Tankering Fuel (kg)

const [extraFuel, setExtraFuel] = React.useState('');
// OPERDAT TRAINING
// Tankering Fuel (kg)

const [tankeringFuel, setTankeringFuel] = React.useState('');
// OPERDAT TRAINING — OPTIONAL FUEL
const [etopsFuel, setEtopsFuel] = React.useState('');
const [ballastFuel, setBallastFuel] = React.useState('');
const [policyFuel, setPolicyFuel] = React.useState('');
const [alternateHoldingAltitude, setAlternateHoldingAltitude] =
  React.useState('1500');
  const [savedTrainingOFPs, setSavedTrainingOFPs] =
  React.useState([]);

const [loadingTrainingOFPs, setLoadingTrainingOFPs] =
  React.useState(false);
const loadTrainingOFPs = async () => {
  setLoadingTrainingOFPs(true);

  try {
    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      setSavedTrainingOFPs([]);
      return;
    }

    const { data, error } = await supabase
      .from("training_ofps")
      .select(
        "id, flight_number, departure, destination, file_name, file_path, created_at"
      )
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Training OFP history load error:", error);
      return;
    }

    setSavedTrainingOFPs(data || []);
  } catch (error) {
    console.error("Unable to load Training OFPs:", error);
    } finally {
    setLoadingTrainingOFPs(false);
  }
};

const viewTrainingOFP = async (filePath) => {
  const pdfWindow = window.open("", "_blank");

  if (!pdfWindow) {
    alert("Please allow pop-ups to view the OFP.");
    return;
  }

  try {
    const { data, error } = await supabase.storage
      .from("training-ofps")
      .createSignedUrl(filePath, 60);

    if (error || !data?.signedUrl) {
      throw error || new Error("Signed URL unavailable");
    }

    pdfWindow.location.href = data.signedUrl;
  } catch (error) {
    console.error("Training OFP view error:", error);
    pdfWindow.close();
    alert("Unable to open the saved OFP.");
  }
};
React.useEffect(() => {
  loadTrainingOFPs();
}, []);
// OPERDAT TRAINING — ROUTE SELECTION BY AIRCRAFT

const routeAircraft = [
  ...passengerAircraft,
  ...cargoAircraft
].find(
  aircraft => aircraft.registration === selectedRegistration
);

const routeAircraftType = String(
  routeAircraft?.type ||
  routeAircraft?.model ||
  ''
).trim().toUpperCase();

const routeAircraftCode =
  /^A330(?:\b|$)/.test(routeAircraftType) ||
  routeAircraftType === 'A332'
    ? 'A332'
    : /^B787(?:-9)?(?:\b|$)/.test(routeAircraftType)
      ? 'B789'
      : 'B738';

const isA330 = routeAircraftCode === 'A332';

const selectedTrainingRoute = findTrainingRoute(
  departure,
  destination,
  routeAircraftCode
);
// OPERDAT TRAINING — B787-9 FUEL PLANNING

const b787FuelPlan = routeAircraftCode === 'B789'
  ? calculateB787FuelPlan({
      departure,
      destination,
      alternate,
      averageWind: averageWind === '' ? NaN : Number(averageWind),
      zeroFuelWeight: Number(zfw),
      cruiseLevel: Number(cruiseLevel),

      taxiFuelKg: taxiFuel === '' ? NaN : Number(taxiFuel),

      holdingFuelKg:
        alternateHoldingTime === ''
          ? 0
          : (
              calculateB787HoldingFuel({
                holdingTimeMinutes: Number(alternateHoldingTime)
              })?.holdingFuel ?? NaN
            ),

      extraFuelKg: extraFuel === '' ? 0 : Number(extraFuel),
      tankeringFuelKg: tankeringFuel === '' ? 0 : Number(tankeringFuel),
      etopsFuelKg: etopsFuel === '' ? 0 : Number(etopsFuel),
      ballastFuelKg: ballastFuel === '' ? 0 : Number(ballastFuel),
      policyFuelKg: policyFuel === '' ? 0 : Number(policyFuel)
    })
  : null;
// OPERDAT TRAINING — B787-9 HOLDING CALCULATION

const b787HoldingResult =
  routeAircraftCode === 'B789' &&
  b787FuelPlan &&
  alternateHoldingTime !== '' &&
  Number.isFinite(Number(alternateHoldingTime))
    ? calculateB787HoldingFuel({
        holdingTimeMinutes: Number(alternateHoldingTime)
      })
    : null;

const airDistanceResult =
  selectedTrainingRoute?.distanceNM != null &&
  averageWind !== ''
    ? calculateAirDistance({
        groundDistance: selectedTrainingRoute.distanceNM,
        averageWind: Number(averageWind)
      })
    : null;

    const tripFuelResult = airDistanceResult
  ? calculateTripFuel({
      estimatedTimeHours:
        airDistanceResult.estimatedTimeHours
    })
  : null;
  const lrcTripResult =
  airDistanceResult && cruiseLevel !== ''
    ? calculateLRCTrip({
        airDistance: airDistanceResult.airDistance,
        cruiseLevel
      })
    : null;
    // OPERDAT TRAINING
// Preliminary alternate fuel estimate
// NOT FOR OPERATIONAL USE



const selectedAlternateRoute = findTrainingRoute(
  destination,
  alternate,
  routeAircraftCode
);
// Niveles cubiertos por las tablas de alternativo.
// Se verifica la cobertura con el peso de referencia;
// el plan completo sigue validando los pesos reales.
const a330AvailableAlternateLevels =
  isA330 &&
  selectedAlternateRoute &&
  alternateAverageWind !== '' &&
  Number.isFinite(Number(alternateAverageWind))
    ? [100, 120, 140, 160, 180, 200,
       230, 270, 310, 350, 390].filter(fl => {
        const airDistance =
          calculateA330AlternateAirDistance({
            groundDistanceNm:
              selectedAlternateRoute.distanceNM,
            averageWind: Number(alternateAverageWind),
            alternateFlightLevel: fl
          });

        if (!Number.isFinite(airDistance)) return false;

        return Boolean(
          calculateA330AlternateFuel({
            airDistance,
            cruiseLevel: fl,
            estimatedLandingWeight:
              A330_TRAINING_REFERENCE
                .referenceLandingWeightKg
          })
        );
      })
    : [];

const a330AlternateLevelsKey =
  a330AvailableAlternateLevels.join(',');

// Si cambia la ruta o el viento y el nivel deja de
// estar cubierto, solicitar una nueva selección.
React.useEffect(() => {
  if (!isA330 || alternateFlightLevel === '') return;

  const supportedLevels = a330AlternateLevelsKey
    .split(',')
    .filter(Boolean)
    .map(Number);

  if (!supportedLevels.includes(Number(alternateFlightLevel))) {
    setAlternateFlightLevel('');
  }
}, [
  isA330,
  alternateFlightLevel,
  a330AlternateLevelsKey
]);
// OPERDAT TRAINING — A330-202 FUEL PLANNING

const a330PlanningInputs = {
  departure,
  destination,
  alternate,

  groundDistance:
    selectedTrainingRoute?.distanceNM ?? NaN,

  alternateGroundDistance:
    selectedAlternateRoute?.distanceNM ?? NaN,

  averageWind:
    averageWind === '' ? NaN : Number(averageWind),

  alternateAverageWind:
    alternateAverageWind === ''
      ? NaN
      : Number(alternateAverageWind),

  zeroFuelWeight:
    zfw === '' ? NaN : Number(zfw),

  cruiseLevel:
    cruiseLevel === '' ? NaN : Number(cruiseLevel),

  alternateFlightLevel:
    Number(alternateFlightLevel),

  taxiFuelKg:
    taxiFuel === '' ? NaN : Number(taxiFuel),

  extraFuelKg:
    extraFuel === '' ? 0 : Number(extraFuel),

  tankeringFuelKg:
    tankeringFuel === '' ? 0 : Number(tankeringFuel),

  etopsFuelKg:
    etopsFuel === '' ? 0 : Number(etopsFuel),

  ballastFuelKg:
    ballastFuel === '' ? 0 : Number(ballastFuel),

  policyFuelKg:
    policyFuel === '' ? 0 : Number(policyFuel),

  isaDeviation: 0
};

// A330 — BASE FUEL PLAN WITHOUT ADDITIONAL HOLDING

const a330BaseFuelPlan =
  isA330 &&
  selectedTrainingRoute &&
  selectedAlternateRoute
    ? calculateA330FuelPlan({
        ...a330PlanningInputs,
        holdingFuelKg: 0
      })
    : null;


// A330 — ADDITIONAL HOLDING FUEL

const a330AdditionalHoldingResult =
  a330BaseFuelPlan &&
  Number(a330AdditionalHoldingTime) > 0
    ? calculateA330HoldingFuel({
        holdingWeight:
          a330BaseFuelPlan.estimatedLandingWeight,

        holdingAltitudeFt:
          A330_TRAINING_REFERENCE.finalReserveAltitudeFt,

        holdingTimeMinutes:
          Number(a330AdditionalHoldingTime)
      })
    : null;

// A330 — COMPLETE FUEL PLAN

const a330FuelPlan =
  !a330BaseFuelPlan
    ? null
    : Number(a330AdditionalHoldingTime) === 0
      ? a330BaseFuelPlan
      : a330AdditionalHoldingResult
        ? calculateA330FuelPlan({
            ...a330PlanningInputs,
            holdingFuelKg:
              a330AdditionalHoldingResult.holdingFuel
          })
        : null;

// A330 — FUEL PLAN VALIDATION

const a330FuelEvaluation = isA330
  ? evaluateA330FuelPlan(a330FuelPlan)
  : null;

const alternateFuelResult =
  selectedAlternateRoute?.distanceNM != null &&
  alternateGroundSpeed !== ''
    ? calculateAlternateFuel({
        alternateDistance: selectedAlternateRoute.distanceNM,
        averageGroundSpeed: Number(alternateGroundSpeed),
        alternateFuelFlow: 2500
      })
    : null;


    // Preliminary contingency fuel
// Percentage only — holding comparison pending

const preliminaryContingencyResult =
  lrcTripResult
    ? calculateContingencyFuel({
        tripFuel: lrcTripResult.referenceTripFuel,
        contingencyPercent: 5
      })
    : null;
    const preliminaryHoldingResult =
  zfw !== '' &&
  preliminaryContingencyResult?.contingencyFuel != null
    ? calculateIterativeHoldingFuel({
        zeroFuelWeight: Number(zfw),
        remainingReserveFuel:
  preliminaryContingencyResult.contingencyFuel +
  (extraFuel !== '' && Number(extraFuel) >= 0
    ? Number(extraFuel)
    : 0) +
  (tankeringFuel !== '' && Number(tankeringFuel) >= 0
    ? Number(tankeringFuel)
    : 0),
        holdingMinutes: Number(alternateHoldingTime),
        pressureAltitude: 1500
      })
    : null;
    // OPERDAT TRAINING
// Preliminary Fuel Distribution

const preliminaryFuelDistribution =
  lrcTripResult?.referenceTripFuel != null &&
  preliminaryContingencyResult?.contingencyFuel != null &&
  alternateFuelResult?.alternateFuel != null &&
  preliminaryHoldingResult?.holdingFuel != null &&
  taxiFuel !== '' &&
  extraFuel !== '' &&
  tankeringFuel !== ''
    ? calculateFuelDistribution({
        tripFuel: lrcTripResult.referenceTripFuel,
        contingencyFuel:
          preliminaryContingencyResult.contingencyFuel,
        alternateFuel: alternateFuelResult.alternateFuel,
                holdingFuel: preliminaryHoldingResult.holdingFuel,

        etopsFuel: etopsFuel === '' ? 0 : Number(etopsFuel),
        ballastFuel: ballastFuel === '' ? 0 : Number(ballastFuel),
        policyFuel: policyFuel === '' ? 0 : Number(policyFuel),

        taxiFuel: Number(taxiFuel),
        extraFuel:
          Number(extraFuel) + Number(tankeringFuel)
      })
    : null;
  const aircraftOptions = [
    ...passengerAircraft.map(aircraft => ({
      ...aircraft,
      operationType: 'PASSENGER'
    })),
    ...cargoAircraft.map(aircraft => ({
      ...aircraft,
      operationType: 'FREIGHTER'
    }))
  ]
    .filter(aircraft => {
  console.log('FLIGHT PLANNING AIRCRAFT:', {
    registration: aircraft.registration,
    type: aircraft.type,
    model: aircraft.model,
    operationType: aircraft.operationType
  })

  const aircraftType = String(
  aircraft.type || aircraft.model || ''
).trim();

return /^(B737-800|A320|B787-9|A330|A332)/i.test(aircraftType);
})
    .filter((aircraft, index, array) =>
      array.findIndex(item =>
        item.registration === aircraft.registration
      ) === index
    );

  const selectedAircraft = aircraftOptions.find(
    aircraft =>
      aircraft.registration === selectedRegistration
  );
  // OPERDAT TRAINING — AIRCRAFT ENGINE SELECTION

const selectedAircraftType = String(
  selectedAircraft?.type ||
  selectedAircraft?.model ||
  ''
).trim().toUpperCase();

const isB787 = /^B787(?:-9)?(?:\b|$)/.test(
  selectedAircraftType
);

const trainingAircraftCode = routeAircraftCode;
const currentOFPInputs = JSON.stringify({
  flightNumber,
  selectedRegistration,
  departure,
  destination,
  alternate,
  zfw,
  cruiseLevel,
  averageWind,
  alternateGroundSpeed,
  alternateFlightLevel,
alternateAverageWind,
  alternateHoldingTime,
  a330AdditionalHoldingTime,
  taxiFuel,
  extraFuel,
  tankeringFuel,
  etopsFuel,
  ballastFuel,
  policyFuel,
});

const generatedOFPInputsRef = React.useRef(null);

React.useEffect(() => {
  if (!generatedOFP || !generatedOFPInputsRef.current) return;

  setOfpInputsChanged(
    currentOFPInputs !== generatedOFPInputsRef.current
  );
}, [currentOFPInputs, generatedOFP]);

  // OPERDAT TRAINING — OFP DISPLAY DATA
  // OPERDAT TRAINING — B787-9 OFP PREVIEW
const isB787Preview = routeAircraftCode === 'B789';

const b787Preview = isB787Preview
  ? b787FuelPlan
  : null;
  // OPERDAT TRAINING — A330-202 OFP DATA

const a330OFPData = isA330
  ? {
      aircraftCode: 'A332',
      aircraftType: 'A330-202',

      flightNumber,
      registration: selectedRegistration,
      origin: departure,
      destination,
      alternate,

      routeText:
        selectedTrainingRoute?.routeText ??
        "ROUTE NOT ASSIGNED",

      ezfw:
        zfw === '' ? null : Number(zfw),

      cruiseLevel,

      averageWind:
        averageWind === ''
          ? null
          : Number(averageWind),

      groundDistance:
        selectedTrainingRoute?.distanceNM ?? null,

      alternateDistance:
        selectedAlternateRoute?.distanceNM ?? null,

      alternateFlightLevel:
        Number(alternateFlightLevel),

      alternateAverageWind:
        alternateAverageWind === ''
          ? null
          : Number(alternateAverageWind),

      airDistance:
        a330FuelPlan?.airDistance ?? null,

      alternateAirDistance:
        a330FuelPlan?.alternateAirDistance ?? null,

      estimatedTimeHours:
        Number.isFinite(
          a330FuelPlan?.estimatedTripTimeMinutes
        )
          ? a330FuelPlan.estimatedTripTimeMinutes / 60
          : null,

      alternateTimeMinutes:
        a330FuelPlan?.alternateTimeMinutes ?? null,

      tripFuel:
        a330FuelPlan?.tripFuel ?? null,

      contingencyFuel:
        a330FuelPlan?.contingencyFuel ?? null,

      alternateFuel:
        a330FuelPlan?.alternateFuel ?? null,

      finalReserveFuel:
        a330FuelPlan?.finalReserveFuel ?? null,

      finalReserveTimeMinutes:
        a330FuelPlan
          ? A330_TRAINING_REFERENCE.finalReserveTimeMinutes
          : null,

      holdingFuel:
        a330FuelPlan?.holdingFuel ?? null,

      holdingTimeMinutes:
        a330FuelPlan
          ? Number(a330AdditionalHoldingTime)
          : null,

      taxiFuel:
        a330FuelPlan?.taxiFuel ?? null,

      extraFuel:
        a330FuelPlan?.extraFuel ?? null,

      tankeringFuel:
        a330FuelPlan?.tankeringFuel ?? null,

      etopsFuel:
        a330FuelPlan?.etopsFuel ?? null,

      ballastFuel:
        a330FuelPlan?.ballastFuel ?? null,

      policyFuel:
        a330FuelPlan?.policyFuel ?? null,

      requiredFuel:
        a330FuelPlan?.requiredFuel ?? null,

      totalFuel:
        a330FuelPlan?.totalFuel ?? null,

      takeoffFuel:
        a330FuelPlan?.takeoffFuel ?? null,

      destinationRemainingFuel:
        a330FuelPlan?.destinationRemainingFuel ?? null,

      alternateRemainingFuel:
        a330FuelPlan?.alternateRemainingFuel ?? null,

      alternatePlanningRemainingFuel:
        a330FuelPlan?.alternatePlanningRemainingFuel ?? null,

      afterHoldingFuel: null,

      estimatedRampWeight:
        a330FuelPlan?.estimatedRampWeight ?? null,

      estimatedTakeoffWeight:
        a330FuelPlan?.estimatedTakeoffWeight ?? null,

      estimatedLandingWeight:
        a330FuelPlan?.estimatedLandingWeight ?? null,

      estimatedAlternateLandingWeight:
        a330FuelPlan?.estimatedAlternateLandingWeight ?? null,

      fuelPlanStatus:
        a330FuelEvaluation?.status ??
        'FUEL PLAN NOT AVAILABLE',

      fuelPlanWarnings:
        a330FuelEvaluation?.warnings ?? [],

      simulated: true,
      operationalUse: false
    }
  : null;
const ofpDisplayData = generatedOFP ?? a330OFPData ?? {
  aircraftCode: routeAircraftCode,
  aircraftType: selectedAircraftType || null,
  flightNumber,
  registration: selectedRegistration,
  origin: departure,
  destination,
  alternate,
    routeText:
    selectedTrainingRoute?.routeText ?? "ROUTE NOT ASSIGNED",
  ezfw: zfw === '' ? null : Number(zfw),
  cruiseLevel,
  averageWind: averageWind === '' ? null : Number(averageWind),

 groundDistance: isB787Preview
  ? (selectedTrainingRoute?.distanceNM ?? null)
  : (airDistanceResult?.groundDistance ?? null),

alternateDistance: isB787Preview
  ? (selectedAlternateRoute?.distanceNM ?? null)
  : (alternateFuelResult?.alternateDistance ?? null),

airDistance: isB787Preview
  ? (b787Preview?.airDistance ?? null)
  : (airDistanceResult?.airDistance ?? null),

estimatedTimeHours: isB787Preview
  ? (
      Number.isFinite(b787Preview?.estimatedTripTimeMinutes)
        ? b787Preview.estimatedTripTimeMinutes / 60
        : null
    )
  : (airDistanceResult?.estimatedTimeHours ?? null),

alternateTimeMinutes: isB787Preview
  ? (b787Preview?.alternateTimeMinutes ?? null)
  : (alternateFuelResult?.alternateTimeMinutes ?? null),

  tripFuel: isB787Preview
  ? (b787Preview?.tripFuel ?? null)
  : (lrcTripResult?.referenceTripFuel ?? null),

contingencyFuel: isB787Preview
  ? (b787Preview?.contingencyFuel ?? null)
  : (preliminaryContingencyResult?.contingencyFuel ?? null),

alternateFuel: isB787Preview
  ? (b787Preview?.alternateFuel ?? null)
  : (alternateFuelResult?.alternateFuel ?? null),
finalReserveFuel: isB787Preview
  ? (b787Preview?.finalReserveFuel ?? null)
  : null,

finalReserveTimeMinutes: null,
holdingFuel: isB787Preview
  ? (b787Preview?.holdingFuel ?? null)
  : (preliminaryHoldingResult?.holdingFuel ?? null),

holdingTimeMinutes: isB787Preview
  ? (
      b787Preview
        ? Number(alternateHoldingTime)
        : null
    )
  : (
      preliminaryHoldingResult
        ? Number(alternateHoldingTime)
        : null
    ),
  taxiFuel: taxiFuel === '' ? null : Number(taxiFuel),
  extraFuel: extraFuel === '' ? null : Number(extraFuel),
  tankeringFuel: tankeringFuel === '' ? null : Number(tankeringFuel),
etopsFuel: etopsFuel === '' ? 0 : Number(etopsFuel),
ballastFuel: ballastFuel === '' ? 0 : Number(ballastFuel),
policyFuel: policyFuel === '' ? 0 : Number(policyFuel),
  requiredFuel: isB787Preview
  ? (b787Preview?.requiredFuel ?? null)
  : (preliminaryFuelDistribution?.requiredFuel ?? null),

totalFuel: isB787Preview
  ? (b787Preview?.totalFuel ?? null)
  : (preliminaryFuelDistribution?.totalFuel ?? null),

takeoffFuel: isB787Preview
  ? (b787Preview?.takeoffFuel ?? null)
  : (preliminaryFuelDistribution?.takeoffFuel ?? null),

destinationRemainingFuel: isB787Preview
  ? (b787Preview?.destinationRemainingFuel ?? null)
  : (preliminaryFuelDistribution?.destinationRemainingFuel ?? null),

alternateRemainingFuel: isB787Preview
  ? (b787Preview?.alternateRemainingFuel ?? null)
  : (preliminaryFuelDistribution?.alternateRemainingFuel ?? null),

afterHoldingFuel: isB787Preview
  ? (
      Number.isFinite(b787Preview?.alternateRemainingFuel) &&
      Number.isFinite(b787Preview?.holdingFuel)
        ? b787Preview.alternateRemainingFuel - b787Preview.holdingFuel
        : null
    )
  : (preliminaryFuelDistribution?.afterHoldingFuel ?? null),
};
// OPERDAT TRAINING — OFP STATUS MANAGEMENT

const isOFPBusy =
  savingOFP || pendingOFPSave;

const isOFPStale =
  Boolean(generatedOFP) &&
  (
    ofpInputsChanged ||
    (
      generatedOFPInputsRef.current !== null &&
      currentOFPInputs !== generatedOFPInputsRef.current
    )
  );

const canDownloadOFP =
  Boolean(generatedOFP) &&
  !isOFPBusy &&
  !isOFPStale &&
  !ofpSaveError;

const ofpStatus = isOFPBusy
  ? {
      text: 'OFP GENERATED — SAVING DOCUMENT...',
      color: '#2563eb'
    }
  : !generatedOFP
    ? {
        text: 'OFP PREVIEW — NOT YET GENERATED',
        color: '#a66a00'
      }
    : ofpSaveError
      ? {
          text: 'OFP SAVE FAILED — GENERATE AGAIN',
          color: '#dc2626'
        }
      : isOFPStale
        ? {
            text: 'OFP PARAMETERS MODIFIED — REGENERATE OFP',
            color: '#a66a00'
          }
        : {
            text: 'OFP GENERATED — SNAPSHOT SAVED',
            color: '#167347'
          };
// OPERDAT TRAINING — NEW FLIGHT
const startNewFlight = () => {
  // Clear generated OFP
  
setGeneratedOFP(null);
setOfpInputsChanged(false);
generatedOFPInputsRef.current = null;

  // Flight identification
  setFlightNumber('');
  setSelectedRegistration('');

  // Route
  setDeparture('');
  setDestination('');
  setAlternate('');

  // Flight planning
  setZfw('');
  setCruiseLevel('');
  setAverageWind('');
  setRouteDistance('');

  // Alternate planning
  setAlternateDistance('');
  setAlternateGroundSpeed('');
  setAlternateFuelFlow('');
setAlternateFlightLevel('100');
setAlternateAverageWind('0');
  // Holding configuration
  setAlternateHoldingTime('30');
  setAlternateHoldingAltitude('1500');
setA330AdditionalHoldingTime('0');
  // Fuel configuration
  setTaxiFuel('');
  setExtraFuel('');
  setTankeringFuel('');
  setEtopsFuel('');
setBallastFuel('');
setPolicyFuel('');
setOfpSaveError("");
};
  
// OPERDAT TRAINING — GENERATE OFP
const generateOFP = () => {

  const requiredFields = [
    ["Flight Number", flightNumber],
    ["Aircraft Registration", selectedRegistration],
    ["Departure ICAO", departure],
    ["Destination ICAO", destination],
    ["Alternate ICAO", alternate],
    ["Estimated Zero Fuel Weight", zfw],
    ["Cruise Flight Level", cruiseLevel],
    ["Average Wind Component", averageWind],
   ...(isA330
  ? [
      ["Alternate Flight Level", alternateFlightLevel],
      ["Alternate Average Wind", alternateAverageWind],
      ["Additional Holding Time", a330AdditionalHoldingTime]
    ]
  : [
      ...(routeAircraftCode === 'B789'
        ? []
        : [
            [
              "Alternate Average Ground Speed",
              alternateGroundSpeed
            ]
          ]),
      ["Alternate Holding Time", alternateHoldingTime]
    ]),
    ["Taxi / APU Fuel", taxiFuel],
    ["Extra Fuel", extraFuel],
    ["Tankering Fuel", tankeringFuel],
    ["ETOPS Fuel", etopsFuel],
    ["Ballast Fuel", ballastFuel],
    ["Policy Fuel", policyFuel],
  ];

  const missingFields = requiredFields
    .filter(([, value]) => value == null || String(value).trim() === "")
    .map(([label]) => label);

  if (missingFields.length > 0) {
    alert(
      "INCOMPLETE FLIGHT PLANNING DATA\n\n" +
      "Please complete the following fields:\n\n" +
      missingFields.map((field) => "• " + field).join("\n") +
      "\n\nEnter 0 where applicable."
    );
    return;
  }

  const invalidFuelFields = [
    ["Taxi / APU Fuel", taxiFuel],
    ["Extra Fuel", extraFuel],
    ["Tankering Fuel", tankeringFuel],
    ["ETOPS Fuel", etopsFuel],
    ["Ballast Fuel", ballastFuel],
    ["Policy Fuel", policyFuel],
  ].filter(([, value]) => !Number.isFinite(Number(value)) || Number(value) < 0);

  if (invalidFuelFields.length > 0) {
    alert("INVALID FUEL VALUES\n\nFuel quantities must be zero or greater.");
    return;
  }
// OPERDAT TRAINING — A330 OFP GENERATION

if (isA330) {

  if (savingOFP || pendingOFPSave) {
    return;
  }

  if (
    !selectedTrainingRoute ||
    !selectedAlternateRoute ||
    !a330FuelPlan ||
    !a330OFPData
  ) {
    alert(
      "A330 OFP CALCULATION INCOMPLETE\n\n" +
      "Verify flight planning parameters, selected " +
      "routes and performance table coverage."
    );

    return;
  }

  if (a330FuelEvaluation?.valid !== true) {
    const errors =
      a330FuelEvaluation?.errors ?? [];

    alert(
      "A330 FUEL PLAN INVALID\n\n" +
      (
        errors.length > 0
          ? errors.join("\n")
          : "Fuel plan validation failed."
      ) +
      "\n\nCorrect the flight planning parameters " +
      "before generating the OFP."
    );

    return;
  }

  const ofpData = {
    ...a330OFPData,

    generatedAtUTC:
      new Date().toISOString(),

    validationStatus:
      a330FuelEvaluation.status,

    validationVersion: 1,

    simulated: true,
    operationalUse: false
  };

  generatedOFPInputsRef.current =
    currentOFPInputs;

  setOfpSaveError("");
  setOfpInputsChanged(false);
  setPendingOFPSave(true);
  setGeneratedOFP(ofpData);

  return;
}
    const isB787 = routeAircraftCode === 'B789';

  const calculationsReady = isB787
    ? Boolean(b787FuelPlan)
    : Boolean(
        lrcTripResult &&
        alternateFuelResult &&
        preliminaryHoldingResult &&
        preliminaryFuelDistribution
      );

  if (
    !selectedTrainingRoute ||
    !selectedAlternateRoute ||
    !calculationsReady
  ) {
    alert(
      "OFP CALCULATION INCOMPLETE\n\n" +
      "Verify the selected routes, cruise level, air distance " +
      "and fuel calculations before generating the OFP."
    );
    return;
  }

  const generatedAtUTC = new Date().toISOString();
  // OPERDAT TRAINING — B787-9 OFP
  // Use the B787 fuel planning engine when B789 is selected.

  const b787OFP = routeAircraftCode === 'B789'
    ? b787FuelPlan
    : null;

  const ofpData = {
  generatedAtUTC,
  aircraftCode: routeAircraftCode,
  aircraftType: selectedAircraftType || null,

    flightNumber,
    registration: selectedRegistration,
    origin: departure,
    destination,
    alternate,
        routeText:
      selectedTrainingRoute?.routeText ?? "ROUTE NOT ASSIGNED",
    ezfw: zfw === '' ? null : Number(zfw),
    cruiseLevel,
    averageWind:
      averageWind === '' ? null : Number(averageWind),

    groundDistance:
  isB787
    ? (selectedTrainingRoute?.distanceNM ?? null)
    : (airDistanceResult?.groundDistance ?? null),

alternateDistance:
  isB787
    ? (selectedAlternateRoute?.distanceNM ?? null)
    : (alternateFuelResult?.alternateDistance ?? null),

airDistance:
  isB787
    ? (b787OFP?.airDistance ?? null)
    : (airDistanceResult?.airDistance ?? null),

estimatedTimeHours:
  isB787
    ? (
        Number.isFinite(b787OFP?.estimatedTripTimeMinutes)
          ? b787OFP.estimatedTripTimeMinutes / 60
          : null
      )
    : (airDistanceResult?.estimatedTimeHours ?? null),

alternateTimeMinutes:
  isB787
    ? (b787OFP?.alternateTimeMinutes ?? null)
    : (alternateFuelResult?.alternateTimeMinutes ?? null),

        tripFuel:
      b787OFP
        ? b787OFP.tripFuel
        : (lrcTripResult?.referenceTripFuel ?? null),

    contingencyFuel:
      b787OFP
        ? b787OFP.contingencyFuel
        : (preliminaryContingencyResult?.contingencyFuel ?? null),

    alternateFuel:
      b787OFP
        ? b787OFP.alternateFuel
        : (alternateFuelResult?.alternateFuel ?? null),

    holdingFuel:
      b787OFP
        ? b787OFP.holdingFuel
        : (preliminaryHoldingResult?.holdingFuel ?? null),
     holdingTimeMinutes:
  (isB787 ? b787OFP : preliminaryHoldingResult) &&
  alternateHoldingTime !== '' &&
  Number.isFinite(Number(alternateHoldingTime))
    ? Number(alternateHoldingTime)
    : null,

finalReserveFuel: isB787
  ? (b787OFP?.finalReserveFuel ?? null)
  : null,

finalReserveTimeMinutes: null,
    taxiFuel:
      taxiFuel === '' ? null : Number(taxiFuel),
    extraFuel:
      extraFuel === '' ? null : Number(extraFuel),
    tankeringFuel:
      tankeringFuel === '' ? null : Number(tankeringFuel),
etopsFuel: etopsFuel === '' ? 0 : Number(etopsFuel),
ballastFuel: ballastFuel === '' ? 0 : Number(ballastFuel),
policyFuel: policyFuel === '' ? 0 : Number(policyFuel),
       requiredFuel:
  isB787
    ? (b787OFP?.requiredFuel ?? null)
    : (preliminaryFuelDistribution?.requiredFuel ?? null),

totalFuel:
  isB787
    ? (b787OFP?.totalFuel ?? null)
    : (preliminaryFuelDistribution?.totalFuel ?? null),

takeoffFuel:
  isB787
    ? (b787OFP?.takeoffFuel ?? null)
    : (preliminaryFuelDistribution?.takeoffFuel ?? null),

   destinationRemainingFuel:
  isB787
    ? (b787OFP?.destinationRemainingFuel ?? null)
    : (preliminaryFuelDistribution?.destinationRemainingFuel ?? null),

alternateRemainingFuel:
  isB787
    ? (b787OFP?.alternateRemainingFuel ?? null)
    : (preliminaryFuelDistribution?.alternateRemainingFuel ?? null),

afterHoldingFuel:
  isB787
    ? (
        Number.isFinite(b787OFP?.alternateRemainingFuel) &&
        Number.isFinite(b787OFP?.holdingFuel)
          ? b787OFP.alternateRemainingFuel - b787OFP.holdingFuel
          : null
      )
    : (preliminaryFuelDistribution?.afterHoldingFuel ?? null),
  };

  


generatedOFPInputsRef.current = currentOFPInputs;
setOfpSaveError("");
setOfpInputsChanged(false);
setPendingOFPSave(true);
setGeneratedOFP(ofpData);


};

const saveGeneratedOFP = async (ofpData) => {
  setSavingOFP(true);
  setOfpSaveError("");

  let storagePath = null;

  try {
    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData?.user) {
      throw new Error("Unable to identify the authenticated user.");
    }

    const pdf = await createOFPDocument();
    const pdfBlob = pdf.output("blob");

    const safeFlightNumber =
      String(ofpData.flightNumber || "TRAINING")
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, "") || "TRAINING";

    const pdfFileName = `OPERDAT_OFP_${safeFlightNumber}.pdf`;

    storagePath =
      `${userData.user.id}/${crypto.randomUUID()}_${pdfFileName}`;

    const { error: uploadError } = await supabase.storage
      .from("training-ofps")
      .upload(storagePath, pdfBlob, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { error: recordError } = await supabase
      .from("training_ofps")
      .insert({
        user_id: userData.user.id,
        flight_number: ofpData.flightNumber,
        departure: ofpData.origin,
        destination: ofpData.destination,
        file_name: pdfFileName,
        file_path: storagePath,
      });

    if (recordError) throw recordError;

    await loadTrainingOFPs();

    return true;
  } catch (error) {
    console.error("Automatic OFP save error:", error);

    if (storagePath) {
      // Avoid leaving a PDF without a history record.
      // A removal attempt is harmless if the upload failed.
      await supabase.storage
        .from("training-ofps")
        .remove([storagePath]);
    }

    setOfpSaveError(
      "Unable to save the OFP. Please try again."
    );

    return false;
  } finally {
    setSavingOFP(false);
  }
};

const createOFPDocument = async () => {
  const element = document.getElementById("operdat-training-ofp");

  if (!element) {
    throw new Error("OPERDAT OFP document not found.");
  }

  const canvas = await html2canvas(element, {
    scale: 1,
    backgroundColor: "#ffffff",
    useCORS: true,
    logging: false,
  });

  const imageData = canvas.toDataURL("image/png");

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const margin = 10;
  const usableWidth = pageWidth - margin * 2;
  const usableHeight = pageHeight - margin * 2;

  const imageHeight = (canvas.height * usableWidth) / canvas.width;

  let remainingHeight = imageHeight;
  let offset = 0;

  while (remainingHeight > 0) {
    if (offset > 0) {
      pdf.addPage();
    }

    pdf.addImage(
      imageData,
      "PNG",
      margin,
      margin - offset,
      usableWidth,
      imageHeight
    );

    remainingHeight -= usableHeight;
    offset += usableHeight;
  }

  return pdf;
};

React.useEffect(() => {
  if (!pendingOFPSave || !generatedOFP) return;

  let cancelled = false;

  const saveAfterRender = async () => {
    // Wait until React has rendered the generated OFP.
    await new Promise((resolve) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(resolve)
      )
    );

    if (cancelled) return;

    setPendingOFPSave(false);
    await saveGeneratedOFP(generatedOFP);
  };

  saveAfterRender();

  return () => {
    cancelled = true;
  };
}, [pendingOFPSave, generatedOFP]);


const generateOFPPDF = async () => {
  if (!generatedOFP) {
    alert("Generate the OFP before downloading the PDF.");
    return;
  }

if (
  ofpInputsChanged ||
  (generatedOFPInputsRef.current !== null &&
    currentOFPInputs !== generatedOFPInputsRef.current)
) {
  alert(
    "OFP PARAMETERS MODIFIED\n\n" +
    "Flight planning parameters have changed since the OFP was generated.\n\n" +
    "Please generate a new OFP before downloading the PDF."
  );
  return;
}

  if (savingOFP || pendingOFPSave) {
    alert("Please wait until the OFP saving process finishes.");
    return;
  }

  try {
    const pdf = await createOFPDocument();

    const safeFlightNumber =
      String(generatedOFP.flightNumber || "TRAINING")
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, "") || "TRAINING";

    const pdfFileName = `OPERDAT_OFP_${safeFlightNumber}.pdf`;

    pdf.save(pdfFileName);

    console.log("OFP PDF downloaded:", pdfFileName);
  } catch (error) {
    console.error("OFP PDF download error:", error);
    alert("Unable to download OPERDAT OFP PDF.");
  }
};

  return (
    <div
      style={{
        padding: '28px',
        color: '#ffffff',
        maxWidth: '1100px',
        margin: '0 auto'
      }}
    >
      <div style={{ marginBottom: '24px' }}>
        <div
          style={{
            color: '#8ca9d8',
            fontSize: '12px',
            letterSpacing: '2px',
            fontWeight: '700'
          }}
        >
          <TrainingMissionGenerator
  passengerAircraft={passengerAircraft}
  cargoAircraft={cargoAircraft}
/>
          OPERDAT TRAINING
        </div>

        <h1 style={{ marginBottom: '8px' }}>
          Flight Planning Simulator
        </h1>

        <p style={{ color: '#b9c4d3' }}>
            Flight Dispatch Training
        </p>
      </div>

      <div
        style={{
          padding: '18px',
          marginBottom: '26px',
          borderRadius: '10px',
          background: 'rgba(21,101,255,0.12)',
          border: '1px solid rgba(21,101,255,0.4)',
          textAlign: 'center'
        }}
      >
        <strong>SIMULATED FLIGHT PLAN</strong>

        <div
          style={{
            marginTop: '6px',
            color: '#b9c4d3',
            fontSize: '13px'
          }}
        >
          FOR TRAINING PURPOSES ONLY — NOT FOR OPERATIONAL USE
        </div>
      </div>

      <div
        style={{
          padding: '24px',
          borderRadius: '12px',
          background: 'rgba(15,23,42,0.75)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        <h2 style={{ marginTop: 0 }}>
          Flight Configuration
        </h2>

<div style={{ marginBottom: '20px' }}>
  <label
    htmlFor="training-aircraft"
    style={{
      display: 'block',
      marginBottom: '8px',
      color: '#b9c4d3'
    }}
  >
    Aircraft Registration
  </label>

  <select
    id="training-aircraft"
    value={selectedRegistration}
    onChange={e =>
      setSelectedRegistration(e.target.value)
    }
    style={{
      width: '100%',
      padding: '12px',
      borderRadius: '8px',
      background: '#17243a',
      color: '#ffffff',
      border: '1px solid #43536b'
    }}
  >
    <option value="">Select aircraft</option>

    {aircraftOptions.map(aircraft => (
      <option
        key={aircraft.registration}
        value={aircraft.registration}
      >
        {aircraft.registration} — {aircraft.type}
        {' — '}{aircraft.operationType}
      </option>
    ))}
  </select>
</div>

{selectedAircraft && (
  <div
    style={{
      padding: '15px',
      borderRadius: '8px',
      background: 'rgba(21,101,255,0.10)',
      color: '#dbe7ff',
      marginBottom: '20px'
    }}
  >
    <strong>
      {selectedAircraft.registration}
      {' — '}
      {selectedAircraft.type}
    </strong>

    <p>
      Configuration: {selectedAircraft.operationType}
    </p>

    <p>
      Maximum Takeoff Weight:{' '}
      {selectedAircraft.maxTOW?.toLocaleString()} kg
    </p>

  
  </div>
)}

{/* FLIGHT ROUTE CONFIGURATION */}

<div
  style={{
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(190px, 1fr))',
    gap: '16px',
    marginBottom: '24px'
  }}
>
  {[
    {
      label: 'Flight Number',
      value: flightNumber,
      setter: setFlightNumber,
      maxLength: 10
    },
    {
      label: 'Departure ICAO',
      value: departure,
      setter: setDeparture,
      maxLength: 4
    },
    {
      label: 'Destination ICAO',
      value: destination,
      setter: setDestination,
      maxLength: 4
    },
    {
      label: 'Alternate ICAO',
      value: alternate,
      setter: setAlternate,
      maxLength: 4
    }
  ].map(field => (
    <div key={field.label}>
      <label
        style={{
          display: 'block',
          marginBottom: '8px',
          color: '#b9c4d3'
        }}
      >
        {field.label}
      </label>
      {field.label === 'Departure ICAO' ? (
        <select
          value={departure}
          onChange={(e) => {
            setDeparture(e.target.value);
            setDestination('');
            setAlternate('');
            setGeneratedOFP(null);
          }}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '12px',
            borderRadius: '8px',
            background: '#17243a',
            color: '#ffffff',
            border: '1px solid #43536b'
          }}
        >
          <option value="">Select departure airport</option>
          {getAvailableOrigins(routeAircraftCode).map((icao) => (
            <option key={icao} value={icao}>
              {icao}
            </option>
          ))}
        </select>
            ) : field.label === 'Destination ICAO' ? (
        <select
          value={destination}
          onChange={(e) => {
            setDestination(e.target.value);
            setAlternate('');
            setGeneratedOFP(null);
          }}
          disabled={!departure}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '12px',
            borderRadius: '8px',
            background: '#17243a',
            color: '#ffffff',
            border: '1px solid #43536b',
            cursor: departure ? 'pointer' : 'not-allowed'
          }}
        >
          <option value="">Select destination airport</option>

          {getAvailableDestinations(departure, routeAircraftCode).map((icao) => (
            <option key={icao} value={icao}>
              {icao}
            </option>
          ))}
        </select>
            ) : field.label === 'Alternate ICAO' ? (
        <select
          value={alternate}
          onChange={(e) => {
            setAlternate(e.target.value);
            setGeneratedOFP(null);
          }}
          disabled={!destination}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '12px',
            borderRadius: '8px',
            background: '#17243a',
            color: '#ffffff',
            border: '1px solid #43536b',
            cursor: destination ? 'pointer' : 'not-allowed'
          }}
        >
          <option value="">Select alternate airport</option>

          {getAvailableDestinations(destination, routeAircraftCode).map((icao) => (
            <option key={icao} value={icao}>
              {icao}
            </option>
          ))}
        </select>
      ) : (
      <input
        type="text"
        value={field.value}
        maxLength={field.maxLength}
        onChange={e =>
          field.setter(
            e.target.value.toUpperCase()
          )
        }
        placeholder={
          field.maxLength === 4
            ? 'ICAO'
            : 'NG4521'
        }
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '12px',
          borderRadius: '8px',
          background: '#17243a',
          color: '#ffffff',
          border: '1px solid #43536b'
        }}
      />
            )}
    </div>
  ))}
</div>

{/* FLIGHT PERFORMANCE CONFIGURATION */}

{/* PLANNED ROUTE DISTANCE */}

<div style={{ marginBottom: '24px' }}>
  <label
    htmlFor="training-route-distance"
    style={{
      display: 'block',
      marginBottom: '8px',
      color: '#b9c4d3'
    }}
  >
    Planned Route Distance (NM)
  </label>

  <input
    id="training-route-distance"
    type="number"
    min="1"
    step="1"
value={selectedTrainingRoute?.distanceNM ?? ''}
readOnly
    placeholder="Select departure and destination"
    style={{
      width: '100%',
      maxWidth: '260px',
      boxSizing: 'border-box',
      padding: '12px',
      borderRadius: '8px',
      background: '#17243a',
      color: '#ffffff',
      border: '1px solid #43536b'
    }}
  />
</div>
{/* OPERDAT TRAINING — ALTERNATE AVAILABILITY WARNING */}

{destination &&
  getAvailableDestinations(destination, routeAircraftCode).length === 0 && (
    <div
      role="alert"
      style={{
        padding: '14px 18px',
        marginBottom: '20px',
        borderRadius: '8px',
        background: 'rgba(245, 158, 11, 0.12)',
        border: '1px solid #f59e0b',
        color: '#fbbf24',
        fontSize: '13px',
        lineHeight: '1.6'
      }}
    >
      <strong>ALTERNATE ROUTE NOT AVAILABLE</strong>

      <div style={{ marginTop: '6px' }}>
        No alternate route is currently configured for
        destination {destination}.
        Alternate distance and fuel calculations
        cannot be completed.
      </div>
    </div>
)}
{/* ALTERNATE ROUTE DISTANCE */}

<div style={{ marginBottom: '24px' }}>
  <label
    htmlFor="training-alternate-distance"
    style={{
      display: 'block',
      marginBottom: '8px',
      color: '#b9c4d3'
    }}
  >
    Alternate Route Distance (NM)
  </label>

  <input
    id="training-alternate-distance"
    type="number"
    min="1"
    step="1"
    
value={selectedAlternateRoute?.distanceNM ?? ''}
readOnly

    placeholder="Select destination and alternate"
    style={{
      width: '100%',
      maxWidth: '260px',
      boxSizing: 'border-box',
      padding: '12px',
      borderRadius: '8px',
      background: '#17243a',
      color: '#ffffff',
      border: '1px solid #43536b'
    }}
  />
</div>
{/* ALTERNATE FLIGHT PARAMETERS */}
{isA330 && (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns:
        'repeat(auto-fit, minmax(190px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    }}
  >
    <div>
      <label
        style={{
          display: 'block',
          marginBottom: '8px',
          color: '#b9c4d3'
        }}
      >
        Alternate Flight Level
      </label>

      <select
        value={alternateFlightLevel}
        onChange={e =>
          setAlternateFlightLevel(e.target.value)
        }
        style={{
          width: '100%',
          padding: '12px',
          borderRadius: '8px',
          background: '#17243a',
          color: '#ffffff',
          border: '1px solid #43536b'
        }}
      >
        <option value="">
  {a330AvailableAlternateLevels.length > 0
    ? 'Select alternate flight level'
    : 'No levels available — check route and wind'}
</option>

{a330AvailableAlternateLevels.map(fl => (
  <option key={fl} value={fl}>
    FL{fl}
  </option>
))}
      </select>
    </div>

    <div>
      <label
        style={{
          display: 'block',
          marginBottom: '8px',
          color: '#b9c4d3'
        }}
      >
        Alternate Average Wind Component (kt)
      </label>

      <input
        type="number"
        min="-150"
        max="150"
        step="5"
        value={alternateAverageWind}
        onChange={e =>
          setAlternateAverageWind(e.target.value)
        }
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '12px',
          borderRadius: '8px',
          background: '#17243a',
          color: '#ffffff',
          border: '1px solid #43536b'
        }}
      />

      <div
        style={{
          fontSize: '12px',
          color: '#8ca9d8',
          marginTop: '6px'
        }}
      >
        Positive = Tailwind / Negative = Headwind
      </div>
    </div>
  </div>
)}
{!isA330 && (
<div
  style={{
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(190px, 1fr))',
    gap: '16px',
    marginBottom: '24px'
  }}
>
  {[
    {
      label: 'Alternate Average Ground Speed (kt)',
      value: alternateGroundSpeed,
      setter: setAlternateGroundSpeed
    },
    
  ].map(field => (
    <div key={field.label}>
      <label
        style={{
          display: 'block',
          marginBottom: '8px',
          color: '#b9c4d3'
        }}
      >
        {field.label}
      </label>

      
{field.label === 'Alternate Average Ground Speed (kt)' ? (
  <select
    value={field.value}
    onChange={e => field.setter(e.target.value)}
    style={{
      width: '100%',
      boxSizing: 'border-box',
      padding: '12px',
      borderRadius: '8px',
      background: '#17243a',
      color: '#ffffff',
      border: '1px solid #43536b'
    }}
  >
    <option value="">Select Ground Speed</option>
    <option value="350">350 KT</option>
    <option value="400">400 KT</option>
  </select>
) : (
  <input
    type="number"
    min="1"
    step="1"
    value={field.value}
    onChange={e => field.setter(e.target.value)}
    placeholder="Training estimate"
    style={{
      width: '100%',
      boxSizing: 'border-box',
      padding: '12px',
      borderRadius: '8px',
      background: '#17243a',
      color: '#ffffff',
      border: '1px solid #43536b'
    }}
  />
)}

    </div>
  ))}
</div>
)}
{/* ALTERNATE HOLDING CONFIGURATION */}
{isA330 && (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns:
        'repeat(auto-fit, minmax(190px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    }}
  >
    <div>
      <label
        style={{
          display: 'block',
          marginBottom: '8px',
          color: '#b9c4d3'
        }}
      >
        Final Reserve Time
      </label>

      <input
        type="text"
        value="30 minutes — 1500 ft"
        readOnly
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '12px',
          borderRadius: '8px',
          background: '#17243a',
          color: '#ffffff',
          border: '1px solid #43536b'
        }}
      />

      <div
        style={{
          fontSize: '12px',
          color: '#8ca9d8',
          marginTop: '6px'
        }}
      >
        Automatically calculated — Final Reserve Fuel
      </div>
    </div>

    <div>
      <label
        style={{
          display: 'block',
          marginBottom: '8px',
          color: '#b9c4d3'
        }}
      >
        Additional Holding Time (min)
      </label>

      <select
        value={a330AdditionalHoldingTime}
        onChange={e =>
          setA330AdditionalHoldingTime(e.target.value)
        }
        style={{
          width: '100%',
          padding: '12px',
          borderRadius: '8px',
          background: '#17243a',
          color: '#ffffff',
          border: '1px solid #43536b'
        }}
      >
        {[0, 5, 10, 15, 20, 30, 45, 60].map(minutes => (
          <option key={minutes} value={minutes}>
            {minutes === 0
              ? 'No Additional Holding'
              : `${minutes} minutes`}
          </option>
        ))}
      </select>

      <div
        style={{
          fontSize: '12px',
          color: '#8ca9d8',
          marginTop: '6px'
        }}
      >
        Additional fuel — independent of Final Reserve
      </div>
    </div>
  </div>
)}
{!isA330 && (
<div
  style={{
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(190px, 1fr))',
    gap: '16px',
    marginBottom: '24px'
  }}
>
  <div>
    <label
      htmlFor="alternate-holding-time"
      style={{
        display: 'block',
        marginBottom: '8px',
        color: '#b9c4d3'
      }}
    >
      Alternate Holding Time (min)
    </label>

    <select
      id="alternate-holding-time"
      value={alternateHoldingTime}
      onChange={e =>
        setAlternateHoldingTime(e.target.value)
      }
      style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: '12px',
        borderRadius: '8px',
        background: '#17243a',
        color: '#ffffff',
        border: '1px solid #43536b'
      }}
    >
      <option value="">Select Holding Time</option>
      <option value="15">15 minutes</option>
      <option value="30">30 minutes</option>
    </select>
  </div>
</div>
)}
  {/* OPERDAT TRAINING — TAXI / APU FUEL */}

<div>
  <label
    htmlFor="taxi-fuel"
    style={{
      display: 'block',
      marginBottom: '8px',
      color: '#b9c4d3'
    }}
  >
    Taxi / APU Fuel (kg)
  </label>

  <input
    id="taxi-fuel"
    type="number"
    min="0"
    step="1"
    value={taxiFuel}
    onChange={e => setTaxiFuel(e.target.value)}
    placeholder="Enter Taxi / APU Fuel"
    style={{
      width: '100%',
      boxSizing: 'border-box',
      padding: '12px',
      borderRadius: '8px',
      background: '#17243a',
      color: '#ffffff',
      border: '1px solid #43536b'
    }}
  />
</div>
{/* OPERDAT TRAINING — EXTRA FUEL */}

<div>
  <label
    htmlFor="extra-fuel"
    style={{
      display: 'block',
      marginBottom: '8px',
      color: '#b9c4d3'
    }}
  >
    Extra Fuel (kg)
  </label>

  <input
    id="extra-fuel"
    type="number"
    min="0"
    step="1"
    value={extraFuel}
    onChange={e => setExtraFuel(e.target.value)}
    placeholder="Enter Extra Fuel"
    style={{
      width: '100%',
      boxSizing: 'border-box',
      padding: '12px',
      borderRadius: '8px',
      background: '#17243a',
      color: '#ffffff',
      border: '1px solid #43536b'
    }}
  />
</div>
{/* OPERDAT TRAINING — TANKERING FUEL */}

<div>
  <label
    htmlFor="tankering-fuel"
    style={{
      display: 'block',
      marginBottom: '8px',
      color: '#b9c4d3'
    }}
  >
    Tankering Fuel (kg)
  </label>

  <input
    id="tankering-fuel"
    type="number"
    min="0"
    step="1"
    value={tankeringFuel}
    onChange={e => setTankeringFuel(e.target.value)}
    placeholder="Enter Tankering Fuel"
    style={{
      width: '100%',
      boxSizing: 'border-box',
      padding: '12px',
      borderRadius: '8px',
      background: '#17243a',
      color: '#ffffff',
      border: '1px solid #43536b'
    }}
  />
</div>

{/* OPERDAT TRAINING — OPTIONAL FUEL */}

{[
  {
    id: 'etops-fuel',
    label: 'ETOPS Fuel (kg)',
    value: etopsFuel,
    setter: setEtopsFuel
  },
  {
    id: 'ballast-fuel',
    label: 'Ballast Fuel (kg)',
    value: ballastFuel,
    setter: setBallastFuel
  },
  {
    id: 'policy-fuel',
    label: 'Policy Fuel (kg)',
    value: policyFuel,
    setter: setPolicyFuel
  }
].map(field => (
  <div key={field.id}>
    <label
      htmlFor={field.id}
      style={{
        display: 'block',
        marginBottom: '8px',
        color: '#b9c4d3'
      }}
    >
      {field.label}
    </label>

    <input
      id={field.id}
      type="number"
      min="0"
      step="1"
      value={field.value}
      onChange={e => field.setter(e.target.value)}
      placeholder="Optional — default 0 kg"
      style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: '12px',
        borderRadius: '8px',
        background: '#17243a',
        color: '#ffffff',
        border: '1px solid #43536b'
      }}
    />
  </div>
))}

<h3 style={{ marginTop: '26px', marginBottom: '16px' }}>
  Flight Performance
</h3>

<div
  style={{
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(190px, 1fr))',
    gap: '16px',
    marginBottom: '24px'
  }}
>
  <div>
    <label
      htmlFor="training-zfw"
      style={{
        display: 'block',
        marginBottom: '8px',
        color: '#b9c4d3'
      }}
    >
      Estimated Zero Fuel Weight — EZFW (kg)
    </label>

    <input
      id="training-zfw"
      type="number"
      min="0"
      step="100"
      value={zfw}
      onChange={e => setZfw(e.target.value)}
      placeholder="56000"
      style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: '12px',
        borderRadius: '8px',
        background: '#17243a',
        color: '#ffffff',
        border: '1px solid #43536b'
      }}
    />
  </div>

  <div>
    <label
      htmlFor="training-flight-level"
      style={{
        display: 'block',
        marginBottom: '8px',
        color: '#b9c4d3'
      }}
    >
      Cruise Flight Level
    </label>

    <input
      id="training-flight-level"
      type="number"
      min="0"
      max="450"
      step="10"
      value={cruiseLevel}
      onChange={e => setCruiseLevel(e.target.value)}
      placeholder="350"
      style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: '12px',
        borderRadius: '8px',
        background: '#17243a',
        color: '#ffffff',
        border: '1px solid #43536b'
      }}
    />
  </div>

  <div>
    <label
      htmlFor="training-wind"
      style={{
        display: 'block',
        marginBottom: '8px',
        color: '#b9c4d3'
      }}
    >
      Average Wind Component (kt)
    </label>

    <input
      id="training-wind"
      type="number"
      min="-150"
      max="150"
      step="5"
      value={averageWind}
      onChange={e => setAverageWind(e.target.value)}
      placeholder="-30"
      style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: '12px',
        borderRadius: '8px',
        background: '#17243a',
        color: '#ffffff',
        border: '1px solid #43536b'
      }}
    />

    <div
      style={{
        fontSize: '12px',
        color: '#8ca9d8',
        marginTop: '6px'
      }}
    >
      Positive = Tailwind / Negative = Headwind
    </div>
  </div>
</div>
{/* SIMULATED AIR DISTANCE */}

{/* FIRST ROW — FLIGHT AND ALTERNATE ESTIMATES */}
<div
  style={{
    display: 'grid',
    gridTemplateColumns:
      'repeat(2, minmax(0, 1fr))',
    gap: '20px',
    alignItems: 'start',
    marginTop: '20px'
  }}
>
{!isA330 && airDistanceResult && (
  <div
    style={{
      marginTop: '12px',
      marginBottom: '24px',
      padding: '20px',
      borderRadius: '10px',
      background: 'rgba(21,101,255,0.10)',
      border: '1px solid rgba(21,101,255,0.35)'
    }}
  >
    <h3 style={{ marginTop: 0 }}>
      Preliminary Flight Estimates
    </h3>

    <div
      style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '16px'
      }}
    >
      <div>
        <div style={{ color: '#b9c4d3' }}>
          Ground Distance
        </div>
        <strong>
          {airDistanceResult.groundDistance.toLocaleString()} NM
        </strong>
      </div>

      <div>
        <div style={{ color: '#b9c4d3' }}>
          Average Wind
        </div>
        <strong>
          {airDistanceResult.averageWind} kt
        </strong>
      </div>

      <div>
        <div style={{ color: '#b9c4d3' }}>
          Estimated Air Distance
        </div>
        <strong>
          {airDistanceResult.airDistance.toLocaleString()} NM
        </strong>
      </div>
      <div>
  <div style={{ color: '#b9c4d3' }}>
    Estimated Ground Speed
  </div>
  <strong>
    {airDistanceResult.estimatedGroundSpeed.toFixed(0)} kt
  </strong>
</div>

<div>
  <div style={{ color: '#b9c4d3' }}>
    Estimated Trip Time
  </div>
  <strong>
    {Math.floor(airDistanceResult.estimatedTimeHours)} h{' '}
    {String(
      Math.round(
        (airDistanceResult.estimatedTimeHours % 1) * 60
      )
    ).padStart(2, '0')} min
  </strong>
</div> 
{tripFuelResult && (
  <div>
    <div style={{ color: '#b9c4d3' }}>
      Estimated Trip Fuel
    </div>
    <strong>
      {tripFuelResult.tripFuel.toLocaleString()} kg
    </strong>
  </div>
  
)}
{lrcTripResult && (
  <>
    <div>
      <div style={{ color: '#b9c4d3' }}>
        LRC Reference Trip Fuel
      </div>
      <strong>
        {lrcTripResult.referenceTripFuel.toLocaleString()} kg
      </strong>
    </div>

    <div>
      <div style={{ color: '#b9c4d3' }}>
        LRC Reference Trip Time
      </div>
      <strong>
        {Math.floor(lrcTripResult.referenceTripTimeMinutes / 60)} h{' '}
        {String(
          lrcTripResult.referenceTripTimeMinutes % 60
        ).padStart(2, '0')} min
      </strong>
    </div>
    
  </>
  
)}
    </div>

    <p
      style={{
        marginBottom: 0,
        marginTop: '16px',
        fontSize: '12px',
        color: '#8ca9d8'
      }}
    >
      Preliminary training estimate using a reference
      TAS of 450 kt. Not an operational calculation.
    </p>
  </div>
)}
{/* ALTERNATE FUEL ESTIMATES */}

{!isA330 && alternateFuelResult && (
  <div
    style={{
      marginTop: '12px',
      marginBottom: '24px',
      padding: '20px',
      borderRadius: '10px',
      background: 'rgba(21,101,255,0.10)',
      border: '1px solid rgba(21,101,255,0.35)'
    }}
  >
    <h3 style={{ marginTop: 0 }}>
      Alternate Fuel Estimates
    </h3>

    <div
      style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '16px'
      }}
    >
      <div>
        <div style={{ color: '#b9c4d3' }}>
          Alternate Distance
        </div>
        <strong>
          {alternateFuelResult.alternateDistance.toLocaleString()} NM
        </strong>
      </div>

      <div>
        <div style={{ color: '#b9c4d3' }}>
          Average Ground Speed
        </div>
        <strong>
          {Number(alternateGroundSpeed).toLocaleString()} kt
        </strong>
      </div>

      <div>
        <div style={{ color: '#b9c4d3' }}>
          Alternate Flight Time
        </div>
        <strong>
          {alternateFuelResult.alternateTimeMinutes} min
        </strong>
      </div>

      <div>
        <div style={{ color: '#b9c4d3' }}>
          ALTN FUEL
        </div>
        <strong>
          {alternateFuelResult.alternateFuel.toLocaleString()} kg
        </strong>
      </div>
      
    </div>

    <p
      style={{
        marginBottom: 0,
        marginTop: '16px',
        fontSize: '12px',
        color: '#8ca9d8'
      }}
    >
      Preliminary alternate fuel estimate.
      Simplified training model — not for operational use.
    </p>
   </div>

)}
{isA330 && a330FuelPlan && (
  <div
    style={{
      gridColumn: '1 / -1',
      marginTop: '12px',
      marginBottom: '24px',
      padding: '20px',
      borderRadius: '10px',
      background: 'rgba(21,101,255,0.10)',
      border: '1px solid rgba(21,101,255,0.35)'
    }}
  >
    <h3 style={{ marginTop: 0 }}>
      A330-202 Flight Estimates — M.80 / LRC
    </h3>

    <div
      style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '20px'
      }}
    >
      {[
        ['Ground Distance',
          a330FuelPlan.groundDistance, 'NM'],

        ['Average Wind',
          a330FuelPlan.averageWind, 'kt'],

        ['Estimated Air Distance',
          a330FuelPlan.airDistance, 'NM'],

        ['Estimated Trip Time',
          a330FuelPlan.estimatedTripTimeMinutes, 'min'],

        ['Estimated Trip Fuel',
          a330FuelPlan.tripFuel, 'kg'],

        ['Alternate Ground Distance',
          a330FuelPlan.alternateGroundDistance, 'NM'],

        ['Alternate Average Wind',
          a330FuelPlan.alternateAverageWind, 'kt'],

        ['Alternate Air Distance',
          a330FuelPlan.alternateAirDistance, 'NM'],

        ['Alternate Flight Time',
          a330FuelPlan.alternateTimeMinutes, 'min'],

        ['Alternate Fuel',
          a330FuelPlan.alternateFuel, 'kg'],

        ['Estimated Ramp Weight',
          a330FuelPlan.estimatedRampWeight, 'kg'],

        ['Estimated Takeoff Weight',
          a330FuelPlan.estimatedTakeoffWeight, 'kg'],

        ['Estimated Landing Weight',
          a330FuelPlan.estimatedLandingWeight, 'kg'],

        ['Estimated Alternate Landing Weight',
          a330FuelPlan.estimatedAlternateLandingWeight, 'kg']

      ].map(([label, value, unit]) => (
        <div key={label}>
          <div style={{ color: '#b9c4d3' }}>
            {label}
          </div>

          <strong>
            {Number.isFinite(value)
              ? `${value.toLocaleString()} ${unit}`
              : '—'}
          </strong>
        </div>
      ))}
    </div>

    <p
      style={{
        marginBottom: 0,
        marginTop: '20px',
        fontSize: '12px',
        color: '#8ca9d8'
      }}
    >
      A330-202 CF6-80E1A4 — Simulated training
      performance model. Not for operational use.
    </p>
  </div>
)}
{/* END FIRST ROW */}
</div>

{/* OPERDAT TRAINING — DISPATCH FUEL SUMMARY */}
{/* LRC AIR DISTANCE RANGE WARNING */}

{!isA330 && airDistanceResult &&
  (airDistanceResult.airDistance < 200 ||
    airDistanceResult.airDistance > 5000) && (
    <div
      role="alert"
      style={{
        padding: '14px 18px',
        marginBottom: '20px',
        borderRadius: '8px',
        background: 'rgba(245, 158, 11, 0.12)',
        border: '1px solid #f59e0b',
        color: '#fbbf24',
        fontSize: '13px',
        lineHeight: '1.6'
      }}
    >
      <strong>LRC AIR DISTANCE LIMITATION</strong>

      <div style={{ marginTop: '6px' }}>
        The current B737-800 LRC training model supports
        air distances between 200 and 5,000 NM only.
        The selected route is outside the supported range.
        LRC fuel calculations are unavailable.
      </div>
    </div>
)}
{/* LRC PERFORMANCE RANGE WARNING */}

{!isA330 && cruiseLevel !== '' &&
  (Number(cruiseLevel) < 290 ||
    Number(cruiseLevel) > 370) && (
    <div
      role="alert"
      style={{
        padding: '14px 18px',
        marginBottom: '20px',
        borderRadius: '8px',
        background: 'rgba(245, 158, 11, 0.12)',
        border: '1px solid #f59e0b',
        color: '#fbbf24',
        fontSize: '13px',
        lineHeight: '1.6'
      }}
    >
      <strong>LRC PERFORMANCE LIMITATION</strong>

      <div style={{ marginTop: '6px' }}>
        The current B737-800 LRC training model supports
        cruise levels FL290 through FL370 only.
        Select a level within this range to enable
        LRC fuel calculations.
      </div>
    </div>
)}
{isA330 && (
  <div
    role="status"
    style={{
      padding: '16px',
      marginBottom: '20px',
      borderRadius: '8px',
      background: a330FuelEvaluation?.valid
        ? 'rgba(22,163,74,0.10)'
        : 'rgba(245,158,11,0.10)',
      border: `1px solid ${
        a330FuelEvaluation?.valid
          ? '#22c55e'
          : '#f59e0b'
      }`,
      color: a330FuelEvaluation?.valid
        ? '#86efac'
        : '#fbbf24'
    }}
  >
    <strong>
      {a330FuelEvaluation?.status ??
        'FUEL PLAN NOT AVAILABLE'}
    </strong>

    {a330FuelEvaluation?.errors?.map(error => (
      <div key={error} style={{ marginTop: '6px' }}>
        {error}
      </div>
    ))}

    {a330FuelEvaluation?.warnings?.map(warning => (
      <div
        key={warning}
        style={{
          marginTop: '6px',
          color: '#fbbf24'
        }}
      >
        {warning}
      </div>
    ))}
  </div>
)}
{isA330 ? (
  <FuelPlanningSummary
    aircraftCode="A332"

    tripFuel={
      a330FuelPlan?.tripFuel ?? null
    }

    tripTimeMinutes={
      a330FuelPlan?.estimatedTripTimeMinutes ?? null
    }

    contingencyFuel={
      a330FuelPlan?.contingencyFuel ?? null
    }

    alternateFuel={
      a330FuelPlan?.alternateFuel ?? null
    }

    alternateTimeMinutes={
      a330FuelPlan?.alternateTimeMinutes ?? null
    }

    finalReserveFuel={
      a330FuelPlan?.finalReserveFuel ?? null
    }

    finalReserveTimeMinutes={
      a330FuelPlan
        ? A330_TRAINING_REFERENCE.finalReserveTimeMinutes
        : null
    }

    holdingFuel={
      a330FuelPlan?.holdingFuel ?? null
    }

    holdingTimeMinutes={
      a330FuelPlan
        ? Number(a330AdditionalHoldingTime)
        : null
    }

    taxiFuel={
      a330FuelPlan?.taxiFuel ?? null
    }

    extraFuel={
      a330FuelPlan?.extraFuel ?? null
    }

    tankeringFuel={
      a330FuelPlan?.tankeringFuel ?? null
    }

    etopsFuel={
      a330FuelPlan?.etopsFuel ?? null
    }

    ballastFuel={
      a330FuelPlan?.ballastFuel ?? null
    }

    policyFuel={
      a330FuelPlan?.policyFuel ?? null
    }

    requiredFuel={
      a330FuelPlan?.requiredFuel ?? null
    }

    totalFuel={
      a330FuelPlan?.totalFuel ?? null
    }

    takeoffFuel={
      a330FuelPlan?.takeoffFuel ?? null
    }
  />
) : (
<FuelPlanningSummary
  aircraftCode={routeAircraftCode}
  tripFuel={
  routeAircraftCode === 'B789'
    ? (b787FuelPlan?.tripFuel ?? null)
    : (lrcTripResult?.referenceTripFuel ?? null)
}
 tripTimeMinutes={
  routeAircraftCode === 'B789'
    ? (b787FuelPlan?.estimatedTripTimeMinutes ?? null)
    : (lrcTripResult?.referenceTripTimeMinutes ?? null)
}
  contingencyFuel={
  routeAircraftCode === 'B789'
    ? (b787FuelPlan?.contingencyFuel ?? null)
    : (preliminaryContingencyResult?.contingencyFuel ?? null)
}
 alternateFuel={
  routeAircraftCode === 'B789'
    ? (b787FuelPlan?.alternateFuel ?? null)
    : (alternateFuelResult?.alternateFuel ?? null)
}
finalReserveFuel={
  routeAircraftCode === 'B789'
    ? (b787FuelPlan?.finalReserveFuel ?? null)
    : null
}
  alternateTimeMinutes={
  routeAircraftCode === 'B789'
    ? (b787FuelPlan?.alternateTimeMinutes ?? null)
    : (alternateFuelResult?.alternateTimeMinutes ?? null)
}
  holdingFuel={
  routeAircraftCode === 'B789'
    ? (b787HoldingResult?.holdingFuel ?? null)
    : (preliminaryHoldingResult?.holdingFuel ?? null)
}
  holdingTimeMinutes={
  routeAircraftCode === 'B789'
    ? (b787HoldingResult?.holdingTimeMinutes ?? null)
    : (
        preliminaryHoldingResult
          ? Number(alternateHoldingTime)
          : null
      )
}
taxiFuel={
  taxiFuel !== '' &&
  Number.isFinite(Number(taxiFuel)) &&
  Number(taxiFuel) >= 0
    ? Number(taxiFuel)
    : null
}
extraFuel={
  extraFuel !== '' &&
  Number.isFinite(Number(extraFuel)) &&
  Number(extraFuel) >= 0
    ? Number(extraFuel)
    : null
}
etopsFuel={Number(etopsFuel || 0)}
ballastFuel={Number(ballastFuel || 0)}
policyFuel={Number(policyFuel || 0)}
tankeringFuel={
  tankeringFuel !== '' &&
  Number.isFinite(Number(tankeringFuel)) &&
  Number(tankeringFuel) >= 0
    ? Number(tankeringFuel)
    : null
}
requiredFuel={
  routeAircraftCode === 'B789'
    ? (b787FuelPlan?.requiredFuel ?? null)
    : (preliminaryFuelDistribution?.requiredFuel ?? null)
}

totalFuel={
  routeAircraftCode === 'B789'
    ? (b787FuelPlan?.totalFuel ?? null)
    : (preliminaryFuelDistribution?.totalFuel ?? null)
}
takeoffFuel={
  routeAircraftCode === 'B789'
    ? (b787FuelPlan?.takeoffFuel ?? null)
    : (preliminaryFuelDistribution?.takeoffFuel ?? null)
}
/>
)}

{/* OPERDAT TRAINING — ROUTE DETAILS */}
{selectedTrainingRoute && (
  <div style={{ marginTop: '24px' }}>
    <TrainingRouteDetails
      origin={departure}
      destination={destination}
      cruiseLevel={cruiseLevel}
      route={selectedTrainingRoute.routeText}
    />
  </div>
)}
{/* OPERDAT TRAINING — OFP PREVIEW */}

<div style={{ marginTop: '30px' }}>
  
 <TrainingOFP
  {...ofpDisplayData}
/>
{/* OPERDAT TRAINING — OFP STATUS */}
<div
  style={{
    marginTop: '24px',
    marginBottom: '10px',
    fontSize: '13px',
    fontWeight: 'bold',
    color: ofpStatus.color
  }}
>
  {ofpStatus.text}
</div>
</div>
{/* OPERDAT TRAINING — GENERATE OFP */}
<div style={{ marginTop: '20px' }}>
  
<button
  type="button"
  onClick={generateOFP}
  disabled={savingOFP || pendingOFPSave}

    style={{
      padding: '12px 24px',
      
backgroundColor: savingOFP || pendingOFPSave
  ? '#64748b'
  : '#1769aa',

      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontWeight: 'bold',
      cursor: 'pointer',
    }}
  >
    
{savingOFP || pendingOFPSave
  ? 'Saving OFP...'
  : 'Generate OFP'}

  </button>
</div>
{/* OPERDAT TRAINING — PDF EXPORT */}
<div style={{ marginTop: '20px', marginBottom: '24px' }}>
  
  <button
    type="button"
    onClick={generateOFPPDF}
disabled={!canDownloadOFP}
    style={{
      padding: '14px 24px',
      background: '#1565ff',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: 'bold',
      opacity: canDownloadOFP ? 1 : 0.5,
cursor: canDownloadOFP
  ? 'pointer'
  : 'not-allowed'
    }}
  >
    Generate OFP PDF
  </button>
</div>

<p style={{ color: '#b9c4d3' }}>
  Status: Simulator under development
</p>

<p style={{ color: '#8ca9d8' }}>
  Route selection, weather conditions,
  fuel planning and simulated flight plan
  generation will be added progressively.
</p>
{/* OPERDAT TRAINING — NEW FLIGHT */}
{generatedOFP && (
  <div style={{ marginTop: '10px' }}>
    <button
      type="button"
      onClick={startNewFlight}
      disabled={savingOFP || pendingOFPSave}
      style={{
        padding: '10px 20px',
        backgroundColor: '#64748b',
        color: '#ffffff',
        border: 'none',
        borderRadius: '6px',
        fontWeight: 'bold',
        cursor: savingOFP || pendingOFPSave
  ? 'not-allowed'
  : 'pointer',
opacity: savingOFP || pendingOFPSave ? 0.5 : 1,
      }}
    >
      New Flight
    </button>
  </div>
)}
<div
  style={{
    marginTop: 24,
    padding: 20,
    border: "1px solid #34445a",
    borderRadius: 10,
    backgroundColor: "#172235",
  }}
>
  <h3 style={{ color: "#ffffff", marginTop: 0 }}>
    Saved Training OFPs
  </h3>

  {loadingTrainingOFPs ? (
    <p style={{ color: "#b9c4d3" }}>
      Loading saved OFPs...
    </p>
  ) : savedTrainingOFPs.length === 0 ? (
    <p style={{ color: "#b9c4d3" }}>
      No saved OFPs yet.
    </p>
  ) : (
    <div>
      {savedTrainingOFPs.map((ofp, index) => (
        <div
          key={ofp.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            padding: "12px 0",
            borderBottom: "1px solid #34445a",
          }}
        >
          <div>
            <strong style={{ color: "#ffffff" }}>
              {String(index + 1).padStart(3, "0")} —{" "}
              {ofp.flight_number || "TRAINING"}
            </strong>

            <div style={{ color: "#8ca9d8", marginTop: 4 }}>
              {ofp.departure || "----"} →{" "}
              {ofp.destination || "----"}
            </div>

            <small style={{ color: "#b9c4d3" }}>
              {new Date(ofp.created_at).toLocaleString()}
            </small>
          </div>

          <button
  type="button"
  onClick={() => viewTrainingOFP(ofp.file_path)}
  style={{
    padding: "8px 14px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontWeight: 600,
    whiteSpace: "nowrap",
  }}
>
  View OFP
</button>
        </div>
      ))}
    </div>
  )}
</div>
</div>

</div>
);
}
