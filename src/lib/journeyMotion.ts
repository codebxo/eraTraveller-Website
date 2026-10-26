export const JOURNEY_ROUTE =
  "M 230 150 C 290 160 330 210 390 245 S 430 380 520 410 S 900 430 950 620 C 900 700 780 850 680 930 S 300 1030 350 1210 S 860 1280 900 1450 C 910 1460 925 1500 950 1550";

export const KERALA_JOURNEY_ROUTE =
  "M 970 150 C 910 160 870 210 810 245 S 770 380 680 410 S 300 430 250 620 C 300 700 420 850 520 930 S 900 1030 850 1210 S 340 1280 300 1450 C 290 1460 275 1500 250 1550";

export const JOURNEY_VIEWBOX = { width: 1200, height: 1700 };

export function clampProgress(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function journeyProgress(top: number, height: number, viewport: number) {
  return clampProgress(
    (viewport * 0.25 - top) /
      Math.max(viewport * 0.65, height - viewport * 0.6),
  );
}

export function journeyCardPose(top: number, viewport: number, index: number) {
  const progress = clampProgress((viewport * 0.95 - top) / (viewport * 0.72));
  const eased = 1 - Math.pow(1 - progress, 3);
  const restingTurn = [-4.5, 3.5, 4, -3.5][index % 4] ?? -4.5;
  return {
    lift: (1 - eased) * 90,
    turn: restingTurn + (1 - eased) * (index % 2 === 0 ? -9 : 9),
    scale: 0.94 + eased * 0.06,
    opacity: 0.3 + eased * 0.7,
  };
}

type Point = { x: number; y: number };
type FlightPath = {
  getTotalLength: () => number;
  getPointAtLength: (distance: number) => Point;
};

/** Tangent uses screen coordinates so the nose follows the stretched SVG curve. */
export function journeyPlanePose(
  path: FlightPath,
  progress: number,
  width: number,
  height: number,
) {
  const length = path.getTotalLength();
  const distance = clampProgress(progress) * length;
  const point = path.getPointAtLength(distance);
  const before = path.getPointAtLength(Math.max(0, distance - 2));
  const after = path.getPointAtLength(Math.min(length, distance + 2));
  const scaleX = width / JOURNEY_VIEWBOX.width;
  const scaleY = height / JOURNEY_VIEWBOX.height;
  const edgeMargin = Math.min(60, width / 2, height / 2);
  const x = point.x * scaleX;
  const y = point.y * scaleY;
  return {
    x: Math.max(edgeMargin, Math.min(width - edgeMargin, x)),
    y: Math.max(edgeMargin, Math.min(height - edgeMargin, y)),
    angle:
      Math.atan2((after.y - before.y) * scaleY, (after.x - before.x) * scaleX) *
        (180 / Math.PI) +
      90,
  };
}
