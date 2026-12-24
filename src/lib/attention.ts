/**
 * Softmax только по доступным слева токенам (0…position).
 * Будущие позиции получают ровно ноль — это причинная маска decoder-only модели.
 */
export function maskedSoftmax(scores: readonly number[], position: number): number[] {
  if (position < 0 || position >= scores.length) {
    throw new Error('Позиция вне диапазона оценок внимания');
  }
  const available = scores.slice(0, position + 1);
  const max = Math.max(...available);
  const exps = available.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  const weights = scores.map(() => 0);
  for (let i = 0; i <= position; i += 1) {
    weights[i] = total > 0 ? exps[i] / total : 0;
  }
  return weights;
}

/** Каждая строка — запрос; столбцы — ключи. Матрица причинная и нормированная. */
export function causalAttentionMatrix(rawScores: readonly (readonly number[])[]): number[][] {
  const size = rawScores.length;
  if (rawScores.some((row) => row.length !== size)) {
    throw new Error('Матрица оценок внимания должна быть квадратной');
  }
  return rawScores.map((row, rowIndex) => maskedSoftmax(row, rowIndex));
}

/** Индекс самого сильного источника внимания в строке. */
export function topAttendedIndex(weights: readonly number[]): number {
  let best = -1;
  let bestValue = -Infinity;
  for (let i = 0; i < weights.length; i += 1) {
    if (weights[i] > bestValue) {
      best = i;
      bestValue = weights[i];
    }
  }
  return best;
}

