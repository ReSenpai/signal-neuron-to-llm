export type ActivationName = 'relu' | 'sigmoid' | 'tanh' | 'linear';

export interface NeuronResult {
  z: number;
  output: number;
}

/** Скалярное произведение входа и весов плюс смещение. */
export function weightedSum(
  inputs: readonly number[],
  weights: readonly number[],
  bias: number,
): number {
  if (inputs.length !== weights.length) {
    throw new Error('Длины входа и весов должны быть одинаковыми');
  }
  let sum = bias;
  for (let i = 0; i < inputs.length; i += 1) {
    sum += inputs[i] * weights[i];
  }
  return sum;
}

/** Численно устойчивые версии основных функций активации. */
export function activate(z: number, kind: ActivationName): number {
  switch (kind) {
    case 'relu':
      return Math.max(0, z);
    case 'sigmoid':
      if (z >= 0) return 1 / (1 + Math.exp(-z));
      return Math.exp(z) / (1 + Math.exp(z));
    case 'tanh':
      return Math.tanh(z);
    case 'linear':
      return z;
  }
}

/** Один искусственный нейрон: взвешенная сумма, затем нелинейность. */
export function neuronForward(
  inputs: readonly number[],
  weights: readonly number[],
  bias: number,
  activation: ActivationName,
): NeuronResult {
  const z = weightedSum(inputs, weights, bias);
  return { z, output: activate(z, activation) };
}

