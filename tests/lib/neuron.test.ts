import { describe, expect, it } from 'vitest';
import { activate, neuronForward, weightedSum } from '../../src/lib/neuron';

describe('искусственный нейрон', () => {
  it('считает взвешенную сумму со смещением', () => {
    expect(weightedSum([1, 2], [0.5, -1], 0.25)).toBe(-1.25);
    expect(weightedSum([], [], 2)).toBe(2);
  });

  it('применяет нелинейность после суммы', () => {
    expect(neuronForward([1, 2], [0.5, -1], 0.25, 'relu')).toEqual({
      z: -1.25,
      output: 0,
    });
    expect(activate(3, 'relu')).toBe(3);
    expect(activate(0, 'sigmoid')).toBe(0.5);
    expect(activate(-1000, 'sigmoid')).toBeGreaterThanOrEqual(0);
    expect(activate(1000, 'sigmoid')).toBeLessThanOrEqual(1);
    expect(activate(0, 'tanh')).toBe(0);
    expect(activate(-1.25, 'linear')).toBe(-1.25);
  });

  it('не принимает вектор входа и вектор весов разной длины', () => {
    expect(() => weightedSum([1, 2], [1], 0)).toThrow(/одинаков/i);
  });
});

