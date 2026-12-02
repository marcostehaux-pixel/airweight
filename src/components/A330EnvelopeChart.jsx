import React from "react";

import {
  a330CGToIndex,
  a330IndexToCG,
  validateA330CG,
  A330_CG_ENVELOPES
} from "../utilit/a330WeightbalanceEngine";

import { a330Envelope } from "../envelopes/a330Envelopes";

export default function A330EnvelopeChart({
  zfw,
  tow,
  ldw,
  zfi,
  toi,
  li
}) {
  const width = 920;
  const height = 450;

  const margin = {
    top: 55,
    right: 65,
    bottom: 55,
    left: 75
  };

  const minIndex = -180;
  const maxIndex = 380;

  const {
    minWeight,
    maxWeight
  } = a330Envelope.chartScale;

  const plotWidth =
    width - margin.left - margin.right;

  const plotHeight =
    height - margin.top - margin.bottom;

  const x = (index) =>
    margin.left +
    ((index - minIndex) /
      (maxIndex - minIndex)) *
      plotWidth;

  const y = (weight) =>
    margin.top +
    ((maxWeight - weight) /
      (maxWeight - minWeight)) *
      plotHeight;

  const cgToIndex = (cg, weight) =>
    a330CGToIndex(weight, cg);

  const polygonPoints = (points) => {
    const sampled = [];

    points.forEach((point, i) => {
      const next = points[(i + 1) % points.length];

      for (let step = 0; step < 20; step++) {
        const t = step / 20;

        const cg =
          point[0] + (next[0] - point[0]) * t;

        const weight =
          point[1] + (next[1] - point[1]) * t;

        sampled.push(
          `${x(cgToIndex(cg, weight))},${y(weight)}`
        );
      }
    });

    return sampled.join(" ");
  };

  const cgLines = [
    10, 15, 20, 25, 30, 35, 40
  ];

  const phases = [
    {
      name: "ZFW",
      phase: "ZFW",
      weight: zfw,
      index: zfi,
      color: "#dc2626",
      polygon: a330Envelope.zfwPolygon
    },
    {
      name: "TOW",
      phase: "TAKEOFF",
      weight: tow,
      index: toi,
      color: "#2563eb",
      polygon: a330Envelope.towPolygon
    },
    {
      name: "LDW",
      phase: "LANDING",
      weight: ldw,
      index: li,
      color: "#f59e0b",
      polygon: a330Envelope.ldwPolygon
    }
  ].map(item => {
    const valid =
      item.weight != null &&
      item.index != null &&
      Number.isFinite(Number(item.weight)) &&
      Number(item.weight) > 0 &&
      Number.isFinite(Number(item.index));

    const cg = valid
      ? a330IndexToCG(
          Number(item.weight),
          Number(item.index)
        )
      : null;

    const cgOk = valid
      ? validateA330CG({
          weightKg: Number(item.weight),
          cg,
          envelope: A330_CG_ENVELOPES[item.phase]
        }).cgOk
      : false;

    return {
      ...item,
      valid,
      cg,
      cgOk
    };
  });

  return (
    <div
      style={{
        width: "100%",
        overflowX: "auto",
        background: "#111e30",
        borderRadius: 12,
        padding: 12
      }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: "100%",
          minWidth: 650,
          height: "auto"
        }}
      >
        <rect
          width={width}
          height={height}
          fill="#111e30"
        />

        <text
          x={width / 2}
          y={22}
          textAnchor="middle"
          fontSize="16"
          fontWeight="bold"
          fill="#f1f5f9"
        >
          A330-202 — WEIGHT & BALANCE ENVELOPE
        </text>

        <defs>
          <clipPath id="a330-envelope-plot">
            <rect
              x={margin.left}
              y={margin.top}
              width={plotWidth}
              height={plotHeight}
            />
          </clipPath>
        </defs>

        {/* INDEX SCALE */}

        {Array.from(
          { length: 15 },
          (_, i) => -180 + i * 40
        ).map(index => (
          <g key={`index-${index}`}>
            <line
              x1={x(index)}
              x2={x(index)}
              y1={margin.top}
              y2={height - margin.bottom}
              stroke="#334155"
            />

            <text
              x={x(index)}
              y={height - margin.bottom + 20}
              textAnchor="middle"
              fontSize="11"
              fill="#cbd5e1"
            >
              {index}
            </text>
          </g>
        ))}

        {/* WEIGHT SCALE */}

        {Array.from(
          { length: 14 },
          (_, i) => 110000 + i * 10000
        ).map(weight => (
          <g key={`weight-${weight}`}>
            <line
              x1={margin.left}
              x2={width - margin.right}
              y1={y(weight)}
              y2={y(weight)}
              stroke="#e5e7eb"
              strokeOpacity="0.35"
            />

            <text
              x={margin.left - 12}
              y={y(weight) + 4}
              textAnchor="end"
              fontSize="11"
              fill="#cbd5e1"
            >
              {weight / 1000}
            </text>
          </g>
        ))}

        {/* %MAC LINES */}

        {cgLines.map(cg => (
          <g key={`cg-${cg}`}>
            <line
              x1={x(cgToIndex(cg, minWeight))}
              y1={y(minWeight)}
              x2={x(cgToIndex(cg, maxWeight))}
              y2={y(maxWeight)}
              stroke="#64748b"
              strokeDasharray="5 5"
              strokeWidth="1"
              clipPath="url(#a330-envelope-plot)"
            />

            <text
              x={x(cgToIndex(cg, maxWeight))}
              y={margin.top - 8}
              textAnchor="middle"
              fontSize="10"
              fill="#93c5fd"
            >
              {cg}%
            </text>
          </g>
        ))}

        {/* ENVELOPE POLYGONS */}

        <g clipPath="url(#a330-envelope-plot)">
          {[phases[1], phases[2], phases[0]].map(item => (
            <polygon
              key={item.phase}
              points={polygonPoints(item.polygon)}
              fill={item.color}
              fillOpacity="0.05"
              stroke={item.color}
              strokeWidth="2.5"
              strokeDasharray={
                item.phase === "LANDING"
                  ? "6 4"
                  : undefined
              }
            />
          ))}
        </g>

        {/* AIRCRAFT CG POINTS */}

        {phases.map(item => {
          if (!item.valid) return null;

          const px = x(Number(item.index));
          const py = y(Number(item.weight));

          const outsidePlot =
            px < margin.left ||
            px > width - margin.right ||
            py < margin.top ||
            py > height - margin.bottom;

          if (outsidePlot) return null;

          const pointColor = item.cgOk
            ? item.color
            : "#ff4444";

          return (
            <g key={`point-${item.phase}`}>
              {item.phase === "TAKEOFF" ? (
                <rect
                  x={px - 5}
                  y={py - 5}
                  width="10"
                  height="10"
                  transform={`rotate(45 ${px} ${py})`}
                  fill={pointColor}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              ) : (
                <circle
                  cx={px}
                  cy={py}
                  r="6"
                  fill={pointColor}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              )}

              <text
                x={px + 12}
                y={py - 10}
                fontSize="12"
                fontWeight="bold"
                fill={pointColor}
              >
                {item.name}
              </text>
            </g>
          );
        })}

        {/* AXIS LABELS */}

        <text
          x={width / 2}
          y={height - 10}
          textAnchor="middle"
          fontSize="13"
          fontWeight="bold"
          fill="#cbd5e1"
        >
          BALANCE INDEX
        </text>

        <text
          x={20}
          y={height / 2}
          transform={`rotate(-90 20 ${height / 2})`}
          textAnchor="middle"
          fontSize="13"
          fontWeight="bold"
          fill="#cbd5e1"
        >
          AIRCRAFT WEIGHT (1000 KG)
        </text>
      </svg>

      {/* CG LEGEND */}

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 24,
          flexWrap: "wrap",
          fontSize: 12,
          marginTop: 8
        }}
      >
        {phases.map(item => (
          <span
            key={item.phase}
            style={{
              color: item.cgOk
                ? item.color
                : "#ff4444"
            }}
          >
            {item.phase === "TAKEOFF" ? "◆" : "●"}
            {" "}
            {item.name}:{" "}
            {item.valid
              ? `${item.cg.toFixed(1)}% MAC`
              : "—"}
            {" — "}
            {!item.valid
              ? "INVALID DATA"
              : item.cgOk
                ? "OK"
                : "OUT OF ENVELOPE"}
          </span>
        ))}
      </div>

      <p
        style={{
          textAlign: "center",
          fontSize: 11,
          color: "#94a3b8",
          marginTop: 8
        }}
      >
        GENERIC TRAINING MODEL — PRELIMINARY
        ENVELOPE — NOT FOR OPERATIONAL USE
      </p>
    </div>
  );
}