export const JOURNEY_ROUTE =
  "M -65 85 C 15 110 45 180 125 205 S 185 350 330 380 S 980 400 1080 650 S 660 820 510 935 S 130 1000 220 1220 S 900 1240 1030 1435 S 1110 1580 1280 1670";

export const KERALA_JOURNEY_ROUTE =
  "M 1265 85 C 1185 110 1155 180 1075 205 S 1015 350 870 380 S 220 400 120 650 S 540 820 690 935 S 1070 1000 980 1220 S 300 1240 170 1435 S 90 1580 -80 1670";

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
  return {
    x: point.x * scaleX,
    y: point.y * scaleY,
    angle:
      Math.atan2((after.y - before.y) * scaleY, (after.x - before.x) * scaleX) *
        (180 / Math.PI) +
      45,
  };
}
