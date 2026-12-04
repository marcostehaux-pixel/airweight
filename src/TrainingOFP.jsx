import React from "react";

export default function TrainingOFP({
  generatedAtUTC = null,
  aircraftCode = null,
aircraftType = null,
alternateFlightLevel = null,
alternateAverageWind = null,
alternateAirDistance = null,
finalReserveFuel = null,
finalReserveTimeMinutes = null,
estimatedRampWeight = null,
estimatedTakeoffWeight = null,
estimatedLandingWeight = null,
estimatedAlternateLandingWeight = null,
alternatePlanningRemainingFuel = null,
fuelPlanStatus = null,
fuelPlanWarnings = [],
  routeText = "ROUTE NOT ASSIGNED",
  flightNumber = "—",
  registration = "—",
  origin = "—",
  destination = "—",
  alternate = "—",
  ezfw = null,
  cruiseLevel = "—",
  averageWind = null,
  groundDistance = null,
  alternateDistance = null,

  tripFuel = null,
  contingencyFuel = null,
    alternateFuel = null,
  alternateTimeMinutes = null,
  holdingFuel = null,
  holdingTimeMinutes = null,
  taxiFuel = null,
  extraFuel = null,
  tankeringFuel = null,

  requiredFuel = null,
  totalFuel = null,
  takeoffFuel = null,
    destinationRemainingFuel = null,
  alternateRemainingFuel = null,
  afterHoldingFuel = null,
  airDistance = null,
  etopsFuel = 0,
ballastFuel = 0,
policyFuel = 0,
estimatedTimeHours = null
}) {
  const isA330 = aircraftCode === 'A332';
  const nowUTC = generatedAtUTC
  ? new Date(generatedAtUTC)
  : new Date();

  const dateUTC = nowUTC.toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const timeUTC = nowUTC.toLocaleTimeString("en-GB", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return (
  <section
    id="operdat-training-ofp"
    style={{
      background: "#ffffff",
        color: "#17212b",
        padding: "24px",
        border: "1px solid #d5dbe3",
        borderRadius: "6px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          borderBottom: "2px solid #233b58",
          paddingBottom: "12px",
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>OPERDAT OFP</h2>
          <small>Operational Flight Plan — Training</small>
        </div>

        <div style={{ textAlign: "right", fontSize: "12px" }}>
          <div>DATE UTC: {dateUTC}</div>
<div>TIME UTC: {timeUTC}</div>
        </div>
      </header>

      <div style={{ marginTop: "18px", marginBottom: "16px" }}>
        <h3
          style={{
            background: "#233b58",
            color: "#ffffff",
            padding: "7px 10px",
            fontSize: "13px",
            margin: "0 0 12px 0",
          }}
        >
          FLIGHT INFORMATION
        </h3>

       <div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "12px",
    fontSize: "15px",
    lineHeight: "1.5",
  }}
>
          <div><strong>FROM:</strong> {origin}</div>
<div><strong>TO:</strong> {destination}</div>
<div><strong>ALTERNATE:</strong> {alternate}</div>
<div>
  <strong>FLIGHT:</strong> {flightNumber || "—"}
</div>
<div>
  <strong>REGISTRATION:</strong> {registration || "—"}
</div>
<div>
  <strong>EZFW:</strong>{" "}
  {ezfw != null ? `${Number(ezfw).toLocaleString()} KG` : "—"}
</div>

<div>
  <strong>CRUISE LEVEL:</strong> {cruiseLevel}
</div>

<div>
  <strong>AVG WIND:</strong>{" "}
  {averageWind != null ? `${averageWind} KT` : "—"}
</div>
        </div>
      </div>

      {/* ROUTE INFORMATION */}
      <div style={{ marginTop: "16px", marginBottom: "16px" }}>
        <h3
          style={{
            background: "#233b58",
            color: "#ffffff",
            padding: "7px 10px",
            fontSize: "13px",
            margin: "0 0 12px 0",
          }}
        >
          ROUTE INFORMATION
        </h3>

        <div style={{ fontSize: "15px", lineHeight: "1.6" }}>
  <div> 
    <div
  style={{
    marginTop: "12px",
    padding: "10px",
    backgroundColor: "#f1f5f9",
    borderRadius: "4px",
    fontSize: "14px",
    color: "#1e293b",
    overflowWrap: "anywhere",
  }}
>
  <strong>PLANNED ROUTE:</strong>
  <div
    style={{
      marginTop: "5px",
      fontFamily: "monospace",
    }}
  >
    {routeText}
  </div>
</div>
    <strong>MAIN ROUTE:</strong> {origin} → {destination}
  </div>

  <div>
    <strong>PLANNED DISTANCE:</strong>{" "}
    {groundDistance != null
      ? `${Number(groundDistance).toLocaleString()} NM`
      : "—"}
  </div>

  <div>
    <strong>ALTERNATE ROUTE:</strong> {destination} → {alternate}
  </div>

  <div>
    <strong>ALTERNATE DISTANCE:</strong>{" "}
    {alternateDistance != null
      ? `${Number(alternateDistance).toLocaleString()} NM`
      : "—"}
  </div>
  {isA330 && (
  <>
    <div>
      <strong>ALTERNATE FLIGHT LEVEL:</strong>{" "}
      {alternateFlightLevel != null
        ? `FL${alternateFlightLevel}`
        : "—"}
    </div>

    <div>
      <strong>ALTERNATE AVG WIND:</strong>{" "}
      {alternateAverageWind != null
        ? `${alternateAverageWind} KT`
        : "—"}
    </div>

    <div>
      <strong>ALTERNATE AIR DISTANCE:</strong>{" "}
      {alternateAirDistance != null
        ? `${alternateAirDistance} NM`
        : "—"}
    </div>
  </>
)}
</div>
      </div>

      {/* FUEL PLANNING */}
      <div style={{ marginTop: "16px", marginBottom: "16px" }}>
        <h3
          style={{
            background: "#233b58",
            color: "#ffffff",
            padding: "7px 10px",
            fontSize: "13px",
            margin: "0 0 12px 0",
          }}
        >
          FUEL PLANNING
        </h3>

        <div style={{ fontSize: "15px", lineHeight: "1.5" }}>
         {[
  ["TRIP FUEL", tripFuel],
  ["CONTINGENCY FUEL", contingencyFuel],
 ["ALTERNATE FUEL", alternateFuel],

...(finalReserveFuel != null
  ? [["FINAL RESERVE FUEL", finalReserveFuel]]
  : []),

[
  isA330
    ? "ADDITIONAL HOLDING FUEL"
    : "HOLDING FUEL",
  holdingFuel
],
  ["TAXI / APU FUEL", taxiFuel],
  ["EXTRA FUEL", extraFuel],
  ["TANKERING FUEL", tankeringFuel],
].map(([label, value]) => (
            <div
              key={label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "1px solid #e2e6eb",
                padding: "3px 8px",
              }}
            >
              <span>{label}</span>
              <strong>
  {value != null && Number.isFinite(Number(value))
    ? `${Number(value).toLocaleString("en-US", {
        maximumFractionDigits: 0,
      })} KG`
    : "—"}
</strong>
            </div>
                   ))}
        </div>
      </div>

      {/* FUEL SUMMARY */}
      <div style={{ marginTop: "16px", marginBottom: "16px" }}>
        <h3
          style={{
            background: "#233b58",
            color: "#ffffff",
            padding: "7px 10px",
            fontSize: "13px",
            margin: "0 0 12px 0",
          }}
        >
          FUEL SUMMARY
        </h3>

       {[
    [
    `TRIP (${Number.isFinite(estimatedTimeHours)
      ? `${Math.round(estimatedTimeHours * 60)} MIN`
      : "—"})`,
    tripFuel
  ],
  ["ENRTE RSV", contingencyFuel],
  [
    `ALTN (${Number.isFinite(alternateTimeMinutes)
      ? `${alternateTimeMinutes} MIN`
      : "—"})`,
    alternateFuel
  ],
   ...(finalReserveFuel != null
    ? [[
        finalReserveTimeMinutes != null
          ? `FINAL RESERVE (${finalReserveTimeMinutes} MIN)`
          : "FINAL RESERVE",
        finalReserveFuel
      ]]
    : []),
  [
  `HOLD ALTN (${holdingTimeMinutes != null
    ? `${holdingTimeMinutes} MIN`
    : "—"})`,
  holdingFuel
],
  ["ETOPS", etopsFuel],
["BALLAST", ballastFuel],
["POLICY", policyFuel],
  ["STORED", 0],
  ["REQUIRED FUEL", requiredFuel],
  ["TAXI / APU", taxiFuel],
  ["EXTRA / TANKERING",
    extraFuel != null && tankeringFuel != null
      ? Number(extraFuel) + Number(tankeringFuel)
      : null
  ],
  ["TOTAL FUEL", totalFuel],
  ["TAKEOFF FUEL", takeoffFuel],
  
].map(([label, value]) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "9px 12px",
              marginBottom: "4px",
              background:
                label === "TOTAL FUEL" ? "#e9eef5" : "#ffffff",
              borderBottom: "1px solid #d5dbe3",
              fontSize: "16px",
              fontWeight: "bold",
            }}
          >
            <span>{label}</span>
            <span>
  {value != null && Number.isFinite(Number(value))
    ? `${Number(value).toLocaleString("en-US", {
        maximumFractionDigits: 0,
      })} KG`
    : "—"}
</span>
          </div>
        ))}
      </div>
{/* FUEL REMAINING ESTIMATES */}
<div style={{ marginTop: "12px", marginBottom: "16px" }}>
  <h3
    style={{
      background: "#233b58",
      color: "#ffffff",
      padding: "7px 10px",
      fontSize: "13px",
      margin: "0 0 10px 0",
    }}
  >
    FUEL REMAINING ESTIMATES — TRAINING
  </h3>

  {[
    ["AT DESTINATION", destinationRemainingFuel],
    ["AT ALTERNATE", alternateRemainingFuel],
    ...(isA330
  ? [[
      "ALTN PLANNING REMAINING FUEL",
      alternatePlanningRemainingFuel
    ]]
  : [[
      "AFTER ALTERNATE HOLDING",
      afterHoldingFuel
    ]]),
  ].map(([label, value]) => (
    <div
      key={label}
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "6px 12px",
        borderBottom: "1px solid #d5dbe3",
        fontSize: "12px",
      }}
    >
      <span>{label}</span>
      <strong>
        {value != null && Number.isFinite(Number(value))
          ? `${Number(value).toLocaleString("en-US", {
              maximumFractionDigits: 0,
            })} KG`
          : "—"}
      </strong>
    </div>
  ))}

  <div style={{ fontSize: "10px", marginTop: "6px", color: "#666" }}>
    SIMULATED VALUES — NOT FOR OPERATIONAL USE
  </div>
</div>
      {/* FLIGHT PERFORMANCE */}
      <div style={{ marginTop: "16px", marginBottom: "16px" }}>
        <h3
          style={{
            background: "#233b58",
            color: "#ffffff",
            padding: "7px 10px",
            fontSize: "13px",
            margin: "0 0 12px 0",
          }}
        >
          FLIGHT PERFORMANCE
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
gap: "12px",
fontSize: "15px",
lineHeight: "1.5",
          }}
        >
         <div>
  <strong>EZFW:</strong>{" "}
  {ezfw != null ? `${Number(ezfw).toLocaleString("en-US")} KG` : "—"}
</div>

<div>
  <strong>CRUISE LEVEL:</strong> {cruiseLevel || "—"}
</div>

<div>
  <strong>AVG WIND:</strong>{" "}
  {averageWind != null ? `${averageWind} KT` : "—"}
</div>

<div>
  <strong>AIR DISTANCE:</strong>{" "}
  {airDistance != null
    ? `${Number(airDistance).toLocaleString("en-US")} NM`
    : "—"}
</div>

<div>
  <strong>GROUND DISTANCE:</strong>{" "}
  {groundDistance != null
    ? `${Number(groundDistance).toLocaleString("en-US")} NM`
    : "—"}
</div>

<div>
  <strong>EST. FLIGHT TIME:</strong>{" "}
  {estimatedTimeHours != null
    ? `${Math.floor(estimatedTimeHours)} h ${String(
        Math.round((estimatedTimeHours % 1) * 60)
      ).padStart(2, "0")} min`
    : "—"}
</div>
{isA330 && (
  <>
    {[
      ["EST. RAMP WEIGHT", estimatedRampWeight],
      ["EST. TOW", estimatedTakeoffWeight],
      ["EST. LDW", estimatedLandingWeight],
      ["EST. ALTN LDW", estimatedAlternateLandingWeight]
    ].map(([label, value]) => (
      <div key={label}>
        <strong>{label}:</strong>{" "}
        {Number.isFinite(value)
          ? `${value.toLocaleString("en-US")} KG`
          : "—"}
      </div>
    ))}
  </>
)}
        </div>
      </div>

      {/* TRAINING NOTES */}
      <div style={{ marginTop: "16px", marginBottom: "16px" }}>
        <h3
          style={{
            background: "#233b58",
            color: "#ffffff",
            padding: "7px 10px",
            fontSize: "13px",
            margin: "0 0 12px 0",
          }}
        >
          TRAINING NOTES
        </h3>

        <div
          style={{
            fontSize: "13px",
lineHeight: "1.5",
color: "#344054",
          }}
        >
          <div>
  Aircraft: {aircraftType || "Training aircraft"}
  {" — Training configuration"}
</div>

<div>
  Fuel and performance figures: Simulated estimates
</div>

{isA330 ? (
  <>
    <div>
      Engine reference: CF6-80E1A4
    </div>

    <div>
      Cruise performance: Mach 0.80
    </div>

    <div>
      Alternate performance: LRC
    </div>

    <div>
      Final Reserve: 30 minutes at 1500 FT
    </div>

    <div>
      Additional holding: As selected in the exercise
    </div>

    <div>
      ALTN planning assumes contingency and additional
      holding fuel consumed before diversion.
    </div>

    <div>
      Fuel Plan Status: {fuelPlanStatus ?? "NOT AVAILABLE"}
    </div>

    {fuelPlanWarnings.map((warning, index) => (
      <div
        key={index}
        style={{ color: "#a66a00" }}
      >
        ADVISORY: {warning}
      </div>
    ))}
  </>
) : (
  <>
    <div>
      Holding reference: 1500 FT pressure altitude
    </div>

    <div>
      Holding time: As selected in the exercise
    </div>
  </>
)}
          <div>
            Navigation data: Training route catalog
          </div>
        </div>
      </div>

      {/* DOCUMENT FOOTER */}
      <footer
        style={{
          marginTop: "24px",
          paddingTop: "10px",
          borderTop: "1px solid #cbd5e1",
          textAlign: "center",
          fontSize: "10px",
          color: "#475569",
        }}
      >
        <div style={{ fontWeight: "bold" }}>
          OPERDAT TRAINING — SIMULATED DOCUMENT
        </div>
        <div>NOT VALID FOR FLIGHT OPERATIONS</div>
           </footer>

      <p
        style={{
          fontSize: "13px",
fontWeight: "bold",
textAlign: "center",
padding: "10px",
background: "#edf1f5",
        }}
      >
        SIMULATED FLIGHT PLAN — FOR TRAINING PURPOSES ONLY —
        NOT FOR OPERATIONAL USE
      </p>
    </section>
  );
}
