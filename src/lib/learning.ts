export interface Point {
  x: number;
  y: number;
}

export interface LineParams {
  w: number;
  b: number;
}

export interface TrainingResult {
  params: LineParams;
  history: number[];
}

/** Учебные точки, лежащие на прямой y = 2x + 1. */
export const EXACT_LINE_POINTS: readonly Point[] = [
  { x: 0, y: 1 },
  { x: 1, y: 3 },
  { x: 2, y: 5 },
  { x: 3, y: 7 },
  { x: 4, y: 9 },
];

export function linearLoss(points: readonly Point[], { w, b }: LineParams): number {
  if (points.length === 0) return 0;
  let sum = 0;
  for (const point of points) {
    const error = w * point.x + b - point.y;
    sum += error * error;
  }
  return sum / points.length;
}

/** Градиент MSE по параметрам w и b. */
export function linearGradients(
  points: readonly Point[],
  { w, b }: LineParams,
): LineParams {
  if (points.length === 0) return { w: 0, b: 0 };
  let dw = 0;
  let db = 0;
  for (const point of points) {
    const error = w * point.x + b - point.y;
    dw += 2 * error * point.x;
    db += 2 * error;
  }
  return { w: dw / points.length, b: db / points.length };
}

/** Один шаг градиентного спуска: параметры идут против градиента. */
export function gradientStep(
  points: readonly Point[],
  params: LineParams,
  learningRate: number,
): LineParams {
  const gradient = linearGradients(points, params);
  return {
    w: params.w - learningRate * gradient.w,
    b: params.b - learningRate * gradient.b,
  };
}

export function trainLine(
  points: readonly Point[],
  initial: LineParams,
  learningRate: number,
  steps: number,
): TrainingResult {
  let params = { ...initial };
  const history = [linearLoss(points, params)];
  for (let step = 0; step < steps; step += 1) {
    params = gradientStep(points, params, learningRate);
    history.push(linearLoss(points, params));
  }
  return { params, history };
}

