export interface SamplingOptions {
  temperature: number;
  topK: number;
  topP: number;
}

function assertTemperature(temperature: number): void {
  if (!Number.isFinite(temperature) || temperature <= 0) {
    throw new Error('Температура должна быть положительным числом');
  }
}

function normalize(values: readonly number[]): number[] {
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0);
  if (total <= 0) return values.map(() => 0);
  return values.map((value) => Math.max(0, value) / total);
}

/**
 * exp(logit / T) с вычитанием максимума.
 * При T → 0 распределение становится всё острее, при T > 1 — площе.
 */
export function softmaxWithTemperature(
  logits: readonly number[],
  temperature: number,
): number[] {
  assertTemperature(temperature);
  if (logits.length === 0) return [];
  const scaled = logits.map((logit) => logit / temperature);
  const max = Math.max(...scaled);
  const exps = scaled.map((value) => Math.exp(value - max));
  return normalize(exps);
}

/** Оставляет k наибольших вероятностей, остальные обнуляет и нормирует. */
export function filterTopK(probabilities: readonly number[], k: number): number[] {
  if (!Number.isInteger(k) || k < 1) {
    throw new Error('top-k должно быть целым числом не меньше 1');
  }
  if (k >= probabilities.length) return [...probabilities];
  const keep = new Set(
    probabilities
      .map((probability, index) => ({ probability, index }))
      .sort((a, b) => b.probability - a.probability || a.index - b.index)
      .slice(0, k)
      .map((entry) => entry.index),
  );
  return normalize(
    probabilities.map((probability, index) => (keep.has(index) ? probability : 0)),
  );
}

/**
 * Nucleus sampling: оставляет минимальный набор самых вероятных токенов,
 * чья суммарная вероятность не меньше p, затем перенормирует.
 */
export function filterTopP(probabilities: readonly number[], p: number): number[] {
  if (!Number.isFinite(p) || p <= 0 || p > 1) {
    throw new Error('top-p должно быть в интервале (0, 1]');
  }
  if (probabilities.length === 0) return [];
  const normalized = normalize(probabilities);
  if (p >= 1) return normalized;
  const sorted = normalized
    .map((probability, index) => ({ probability, index }))
    .sort((a, b) => b.probability - a.probability || a.index - b.index);
  const keep = new Set<number>();
  let cumulative = 0;
  for (const entry of sorted) {
    keep.add(entry.index);
    cumulative += entry.probability;
    if (cumulative >= p - 1e-12) break;
  }
  return normalize(
    normalized.map((probability, index) => (keep.has(index) ? probability : 0)),
  );
}

/** Полный путь от логитов до итогового распределения. */
export function softenedDistribution(
  logits: readonly number[],
  { temperature, topK, topP }: SamplingOptions,
): number[] {
  return filterTopP(
    filterTopK(softmaxWithTemperature(logits, temperature), topK),
    topP,
  );
}

/** Сэмплирование из категориального распределения по числу rng ∈ [0, 1). */
export function sampleIndex(
  probabilities: readonly number[],
  rng: () => number = Math.random,
): number {
  const r = rng();
  let cumulative = 0;
  for (let i = 0; i < probabilities.length; i += 1) {
    cumulative += Math.max(0, probabilities[i]);
    if (r < cumulative) return i;
  }
  for (let i = probabilities.length - 1; i >= 0; i -= 1) {
    if (probabilities[i] > 0) return i;
  }
  return -1;
}

