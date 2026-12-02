import {
  B787_GRAPHIC_POLYGONS
} from './b787WeightBalanceEngine'
import {
  A320_CG_ENVELOPES
} from './a320WeightBalanceEngine'
import {
  passengerEnvelope,
  passengerZfwEnvelope,
  passengerMapIndex,
  passengerMapWeight
} from '../envelopeValidation'
import {
  a330CGToIndex
} from './a330WeightbalanceEngine'

import {
  a330Envelope
} from '../envelopes/a330Envelopes'
export function addPassengerEnvelopePage(doc, {
  selectedAircraft,
  flightNumber,
  flightFrom,
  flightTo,
  zfw,
  tow,
  ldw,
  zfCg,
  toCg,
  landingCg,
  zfi,
  toi,
  li
}) {
  doc.addPage();

  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);

  doc.text(
    'PASSENGER WEIGHT & BALANCE ENVELOPE',
    105,
    18,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  doc.text(
    `REGISTRATION: ${selectedAircraft?.registration || '----'}`,
    20,
    30
  );

  doc.text(
    `FLIGHT: ${flightNumber || '----'}`,
    80,
    30
  );

  doc.text(
    `${flightFrom || '----'} - ${flightTo || '----'}`,
    145,
    30
  );

  doc.setDrawColor(180);
  doc.line(20, 36, 190, 36);

  // B737 - PASSENGER ENVELOPE
  if (String(selectedAircraft?.type || '').startsWith('B737')) {
    const chart = {
      x: 25,
      y: 48,
      width: 160,
      height: 205
    };

    // Original B737 graphical coordinates
    const minX = 60;
    const maxX = 750;
    const minY = 50;
    const maxY = 310;

    const mapX = (x) =>
      chart.x +
      ((x - minX) / (maxX - minX)) * chart.width;

    const mapY = (y) =>
      chart.y +
      ((y - minY) / (maxY - minY)) * chart.height;

    // Axes
    doc.setDrawColor(110, 120, 135);
    doc.setLineWidth(0.3);

    doc.line(
      chart.x,
      chart.y,
      chart.x,
      chart.y + chart.height
    );

    doc.line(
      chart.x,
      chart.y + chart.height,
      chart.x + chart.width,
      chart.y + chart.height
    );

    // Weight grid
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);

    for (let weight = 40000; weight <= 85000; weight += 5000) {
      const y = mapY(passengerMapWeight(weight));

      doc.setDrawColor(225, 230, 235);
      doc.line(chart.x, y, chart.x + chart.width, y);

      doc.setTextColor(70);
      doc.text(
        String(weight / 1000),
        chart.x - 3,
        y + 1,
        { align: 'right' }
      );
    }

    // Index grid
    for (let index = 35; index <= 90; index += 5) {
      const x = mapX(passengerMapIndex(index));

      doc.setDrawColor(225, 230, 235);
      doc.line(x, chart.y, x, chart.y + chart.height);

      doc.setTextColor(70);
      doc.text(
        String(index),
        x,
        chart.y + chart.height + 5,
        { align: 'center' }
      );
    }

    // Draw original envelope polygons
    const drawPolygon = (polygon, color) => {
      if (!Array.isArray(polygon) || polygon.length < 3) {
        return;
      }

      doc.setDrawColor(...color);
      doc.setLineWidth(0.8);

      polygon.forEach(([x, y], index) => {
        const [nextX, nextY] =
          polygon[(index + 1) % polygon.length];

        doc.line(
          mapX(x),
          mapY(y),
          mapX(nextX),
          mapY(nextY)
        );
      });
    };

    drawPolygon(
      passengerZfwEnvelope,
      [220, 60, 60]
    );

    drawPolygon(
      passengerEnvelope,
      [40, 100, 210]
    );

    // B737 - Calculated ZFW and TAKEOFF points
    const drawPoint = (index, weight, color, label, offsetX = 0) => {
      const indexValue = Number(index);
      const weightValue = Number(weight);

      if (
        !Number.isFinite(indexValue) ||
        !Number.isFinite(weightValue)
      ) {
        return;
      }

      const x = mapX(passengerMapIndex(indexValue) + offsetX);
      const y = mapY(passengerMapWeight(weightValue));

      doc.setFillColor(...color);
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.2);
      doc.circle(x, y, 2.2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...color);
      doc.text(label, x + 3, y - 3);
    };

    // Same ZFW offset used by the existing validation
    drawPoint(zfi, zfw, [220, 60, 60], 'ZFW', -15);

    drawPoint(toi, tow, [40, 100, 210], 'TOW');

    // Legend
    doc.setFontSize(9);

    doc.setTextColor(220, 60, 60);
    doc.text('ZFW ENVELOPE', 35, 265);

    doc.setTextColor(40, 100, 210);
    doc.text('TAKEOFF ENVELOPE', 110, 265);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(8);

    doc.text(
      'INDEX',
      105,
      273,
      { align: 'center' }
    );

    doc.text(
      'WEIGHT (x1000 KG)',
      25,
      43
    );
  }

  // A320 - TRAINING ENVELOPE
  if (selectedAircraft?.type === 'A320-232') {
    const chart = {
      x: 25,
      y: 48,
      width: 160,
      height: 205
    };

    const minCg = 15;
    const maxCg = 50;
    const minWeight = 35000;
    const maxWeight = 80000;

    const mapX = (cg) =>
      chart.x +
      ((Number(cg) - minCg) / (maxCg - minCg)) *
        chart.width;

    const mapY = (weight) =>
      chart.y +
      chart.height -
      ((Number(weight) - minWeight) /
        (maxWeight - minWeight)) *
        chart.height;

    // Axes and grid
    doc.setDrawColor(110, 120, 135);
    doc.setLineWidth(0.3);

    doc.line(chart.x, chart.y, chart.x, chart.y + chart.height);
    doc.line(
      chart.x,
      chart.y + chart.height,
      chart.x + chart.width,
      chart.y + chart.height
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);

    for (let weight = 35000; weight <= 80000; weight += 5000) {
      const y = mapY(weight);

      doc.setDrawColor(225, 230, 235);
      doc.line(chart.x, y, chart.x + chart.width, y);

      doc.setTextColor(70);
      doc.text(
        String(weight / 1000),
        chart.x - 3,
        y + 1,
        { align: 'right' }
      );
    }

    for (let cg = 15; cg <= 50; cg += 5) {
      const x = mapX(cg);

      doc.setDrawColor(225, 230, 235);
      doc.line(x, chart.y, x, chart.y + chart.height);

      doc.setTextColor(70);
      doc.text(
        String(cg),
        x,
        chart.y + chart.height + 5,
        { align: 'center' }
      );
    }

    // Build polygon from forward and aft limits
    const buildPolygon = (envelope) => {
      const forward = envelope.forward.map(
        ([weight, cg]) => [cg, weight]
      );

      const aft = [...envelope.aft]
        .reverse()
        .map(([weight, cg]) => [cg, weight]);

      return [...forward, ...aft];
    };

    const drawPolygon = (polygon, color) => {
      if (!Array.isArray(polygon) || polygon.length < 3) {
        return;
      }

      doc.setDrawColor(...color);
      doc.setLineWidth(0.8);

      polygon.forEach(([cg, weight], index) => {
        const [nextCg, nextWeight] =
          polygon[(index + 1) % polygon.length];

        doc.line(
          mapX(cg),
          mapY(weight),
          mapX(nextCg),
          mapY(nextWeight)
        );
      });
    };

    drawPolygon(
      buildPolygon(A320_CG_ENVELOPES.ZFW),
      [220, 60, 60]
    );

    drawPolygon(
      buildPolygon(A320_CG_ENVELOPES.TAKEOFF),
      [40, 100, 210]
    );

    // Calculated CG points
    const drawPoint = (cg, weight, color, label) => {
      const x = mapX(cg);
      const y = mapY(weight);

      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return;
      }

      doc.setFillColor(...color);
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.2);
      doc.circle(x, y, 2.2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...color);
      doc.text(label, x + 3, y - 3);
    };

    drawPoint(zfCg, zfw, [220, 60, 60], 'ZFW');
    drawPoint(toCg, tow, [40, 100, 210], 'TOW');

    // Legend
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    doc.setTextColor(220, 60, 60);
    doc.text('ZFW ENVELOPE', 35, 265);

    doc.setTextColor(40, 100, 210);
    doc.text('TAKEOFF ENVELOPE', 110, 265);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(8);

    doc.text('CG (%MAC)', 105, 273, {
      align: 'center'
    });

    doc.text('WEIGHT (x1000 KG)', 25, 43);
  }

  // B787-9 - TRAINING ENVELOPE
  if (selectedAircraft?.type === 'B787-9') {
    const chart = {
      x: 25,
      y: 48,
      width: 160,
      height: 205
    };

    const minCg = 0;
    const maxCg = 50;
    const minWeight = 100000;
    const maxWeight = 260000;

    const mapX = (cg) =>
      chart.x +
      ((cg - minCg) / (maxCg - minCg)) * chart.width;

    const mapY = (weight) =>
      chart.y +
      chart.height -
      ((weight - minWeight) / (maxWeight - minWeight)) *
        chart.height;

    // Axes
    doc.setDrawColor(110, 120, 135);
    doc.setLineWidth(0.3);

    doc.line(
      chart.x,
      chart.y,
      chart.x,
      chart.y + chart.height
    );

    doc.line(
      chart.x,
      chart.y + chart.height,
      chart.x + chart.width,
      chart.y + chart.height
    );

    // Weight grid
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);

    for (let weight = 100000; weight <= 260000; weight += 20000) {
      const y = mapY(weight);

      doc.setDrawColor(225, 230, 235);
      doc.line(chart.x, y, chart.x + chart.width, y);

      doc.setTextColor(70);
      doc.text(
        String(weight / 1000),
        chart.x - 3,
        y + 1,
        { align: 'right' }
      );
    }

    // CG grid
    for (let cg = 0; cg <= 50; cg += 5) {
      const x = mapX(cg);

      doc.setDrawColor(225, 230, 235);
      doc.line(x, chart.y, x, chart.y + chart.height);

      doc.setTextColor(70);
      doc.text(
        String(cg),
        x,
        chart.y + chart.height + 5,
        { align: 'center' }
      );
    }

    // Draw envelope polygons
    const drawPolygon = (polygon, color) => {
      if (!Array.isArray(polygon) || polygon.length < 3) {
        return;
      }

      doc.setDrawColor(...color);
      doc.setLineWidth(0.8);

      polygon.forEach(([cg, weight], index) => {
        const [nextCg, nextWeight] =
          polygon[(index + 1) % polygon.length];

        doc.line(
          mapX(cg),
          mapY(weight),
          mapX(nextCg),
          mapY(nextWeight)
        );
      });
    };

  drawPolygon(
  B787_GRAPHIC_POLYGONS.ZFW,
  [220, 60, 60]
);

drawPolygon(
  B787_GRAPHIC_POLYGONS.TAKEOFF,
  [40, 100, 210]
);

drawPolygon(
  B787_GRAPHIC_POLYGONS.LANDING,
  [22, 163, 74]
);
// ZFW and TAKEOFF calculated points
const drawPoint = (cg, weight, color, label) => {
  const x = mapX(Number(cg));
  const y = mapY(Number(weight));

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return;
  }

  doc.setFillColor(...color);
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.2);

  doc.circle(x, y, 2.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...color);

  doc.text(label, x + 3, y - 3);
};

drawPoint(zfCg, zfw, [220, 60, 60], 'ZFW');
drawPoint(toCg, tow, [40, 100, 210], 'TOW');
drawPoint(landingCg, ldw, [22, 163, 74], 'LDW');
   // Legend
doc.setFontSize(8);

doc.setTextColor(220, 60, 60);
doc.text('ZFW ENVELOPE', 25, 265);

doc.setTextColor(40, 100, 210);
doc.text('TAKEOFF ENVELOPE', 77, 265);

doc.setTextColor(22, 163, 74);
doc.text('LANDING ENVELOPE', 135, 265);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(8);

    doc.text(
      'CG (%MAC)',
      105,
      273,
      { align: 'center' }
    );

    doc.text(
      'WEIGHT (x1000 KG)',
      25,
      43
    );
  }
  // A330-202 - TRAINING ENVELOPE
  if (selectedAircraft?.type === 'A330-202') {

    const chart = {
      x: 25,
      y: 48,
      width: 160,
      height: 205
    };

    const minIndex = -180;
    const maxIndex = 380;
    const minWeight = 110000;
    const maxWeight = 240000;

    const mapX = (index) =>
      chart.x +
      ((index - minIndex) / (maxIndex - minIndex)) *
        chart.width;

    const mapY = (weight) =>
      chart.y +
      chart.height -
      ((weight - minWeight) / (maxWeight - minWeight)) *
        chart.height;

    const colors = {
      ZFW: [220, 38, 38],
      TOW: [37, 99, 235],
      LDW: [217, 119, 6]
    };

    // WEIGHT GRID

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setLineWidth(0.15);

    for (
      let weight = minWeight;
      weight <= maxWeight;
      weight += 10000
    ) {
      const y = mapY(weight);

      doc.setDrawColor(225, 230, 235);

      doc.line(
        chart.x,
        y,
        chart.x + chart.width,
        y
      );

      doc.setTextColor(70);

      doc.text(
        String(weight / 1000),
        chart.x - 3,
        y + 1,
        { align: 'right' }
      );
    }

    // INDEX GRID

    for (
      let index = minIndex;
      index <= maxIndex;
      index += 40
    ) {
      const x = mapX(index);

      doc.setDrawColor(225, 230, 235);

      doc.line(
        x,
        chart.y,
        x,
        chart.y + chart.height
      );

      doc.setTextColor(70);

      doc.text(
        String(index),
        x,
        chart.y + chart.height + 5,
        { align: 'center' }
      );
    }

    // MAC REFERENCE LINES

    const macValues = [
      10, 15, 20, 25, 30, 35, 40
    ];

    doc.setDrawColor(165, 175, 185);
    doc.setTextColor(100);
    doc.setLineWidth(0.2);

    macValues.forEach((cg) => {

      const bottomIndex =
        a330CGToIndex(minWeight, cg);

      const topIndex =
        a330CGToIndex(maxWeight, cg);

      const delta = topIndex - bottomIndex;

      let start = 0;
      let end = 1;

      if (delta !== 0) {
        const t1 =
          (minIndex - bottomIndex) / delta;

        const t2 =
          (maxIndex - bottomIndex) / delta;

        start = Math.max(
          0,
          Math.min(t1, t2)
        );

        end = Math.min(
          1,
          Math.max(t1, t2)
        );
      } else if (
        bottomIndex < minIndex ||
        bottomIndex > maxIndex
      ) {
        return;
      }

      if (start > end) return;

      const startWeight =
        minWeight +
        start * (maxWeight - minWeight);

      const endWeight =
        minWeight +
        end * (maxWeight - minWeight);

      const startIndex =
        bottomIndex + start * delta;

      const endIndex =
        bottomIndex + end * delta;

      doc.line(
        mapX(startIndex),
        mapY(startWeight),
        mapX(endIndex),
        mapY(endWeight)
      );

      const labelX = Math.max(
        chart.x + 5,
        Math.min(
          chart.x + chart.width - 5,
          mapX(endIndex)
        )
      );

      doc.text(
        `${cg}%`,
        labelX,
        mapY(endWeight) + 3,
        { align: 'center' }
      );
    });

    // CHART BORDER

    doc.setDrawColor(110, 120, 135);
    doc.setLineWidth(0.3);

    doc.rect(
      chart.x,
      chart.y,
      chart.width,
      chart.height
    );

    // ENVELOPE POLYGONS

    const drawPolygon = (
      polygon,
      color,
      dashed = false
    ) => {

      if (
        !Array.isArray(polygon) ||
        polygon.length < 3
      ) return;

      doc.setDrawColor(...color);
      doc.setLineWidth(0.7);

      doc.setLineDashPattern(
        dashed ? [2, 1] : [],
        0
      );

      polygon.forEach(
        ([cg, weight], index) => {

          const [nextCg, nextWeight] =
            polygon[
              (index + 1) % polygon.length
            ];

          const steps = 20;

          for (let i = 0; i < steps; i++) {

            const t1 = i / steps;
            const t2 = (i + 1) / steps;

            const cg1 =
              cg + (nextCg - cg) * t1;

            const cg2 =
              cg + (nextCg - cg) * t2;

            const weight1 =
              weight +
              (nextWeight - weight) * t1;

            const weight2 =
              weight +
              (nextWeight - weight) * t2;

            doc.line(
              mapX(
                a330CGToIndex(weight1, cg1)
              ),
              mapY(weight1),
              mapX(
                a330CGToIndex(weight2, cg2)
              ),
              mapY(weight2)
            );
          }
        }
      );

      doc.setLineDashPattern([], 0);
    };

    drawPolygon(
      a330Envelope.towPolygon,
      colors.TOW
    );

    drawPolygon(
      a330Envelope.ldwPolygon,
      colors.LDW,
      true
    );

    drawPolygon(
      a330Envelope.zfwPolygon,
      colors.ZFW
    );

    // CALCULATED FLIGHT POINTS

    const drawPoint = (
      index,
      weight,
      color,
      label
    ) => {

      if (
        !Number.isFinite(index) ||
        !Number.isFinite(weight)
      ) return;

      if (
        index < minIndex ||
        index > maxIndex ||
        weight < minWeight ||
        weight > maxWeight
      ) return;

      const x = mapX(index);
      const y = mapY(weight);

      doc.setFillColor(...color);
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.2);

      doc.circle(x, y, 1.8, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...color);

      const labelOnLeft =
        x > chart.x + chart.width - 15;

      doc.text(
        label,
        labelOnLeft ? x - 3 : x + 3,
        y - 3,
        {
          align: labelOnLeft
            ? 'right'
            : 'left'
        }
      );
    };

    drawPoint(
      zfi,
      zfw,
      colors.ZFW,
      'ZFW'
    );

    drawPoint(
      toi,
      tow,
      colors.TOW,
      'TOW'
    );

    drawPoint(
      li,
      ldw,
      colors.LDW,
      'LDW'
    );

    // LEGEND

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    doc.setTextColor(...colors.ZFW);
    doc.text('ZFW ENVELOPE', 25, 265);

    doc.setTextColor(...colors.TOW);
    doc.text('TAKEOFF ENVELOPE', 80, 265);

    doc.setTextColor(...colors.LDW);
    doc.text('LANDING ENVELOPE', 140, 265);

    doc.setTextColor(0, 0, 0);

    doc.text(
      'INDEX',
      105,
      273,
      { align: 'center' }
    );

    doc.text(
      'WEIGHT (x1000 KG)',
      25,
      43
    );

    doc.setFontSize(7);
    doc.setTextColor(100);

    doc.text(
      'A330-202 GENERIC - PRELIMINARY ENVELOPE',
      105,
      279,
      { align: 'center' }
    );
  }
  doc.setFontSize(8);
  doc.setTextColor(100);

  doc.text(
    'OPERDAT TRAINING - NOT FOR OPERATIONAL USE',
    105,
    285,
    { align: 'center' }
  );
}
