import { describe, expect, it } from 'vitest';
import {
  filterTopK,
  filterTopP,
  sampleIndex,
  softenedDistribution,
  softmaxWithTemperature,
} from '../../src/lib/sampling';

function expectCloseArray(actual: number[], expected: number[], digits = 9) {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((value, index) => {
    expect(value).toBeCloseTo(expected[index], digits);
  });
}

describe('вероятности следующего токена', () => {
  it('softmax превращает логиты в распределение', () => {
    const probs = softmaxWithTemperature([2, 1, 0], 1);
    expect(probs.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(probs[0]).toBeCloseTo(0.6652409558, 8);
    expect(probs[1]).toBeCloseTo(0.2447284711, 8);
    expect(probs[2]).toBeCloseTo(0.0900305732, 8);
  });

  it('температура делает распределение острее или площе', () => {
    const cold = softmaxWithTemperature([2, 1, 0], 0.5);
    const neutral = softmaxWithTemperature([2, 1, 0], 1);
    const hot = softmaxWithTemperature([2, 1, 0], 2);
    expect(cold[0]).toBeGreaterThan(neutral[0]);
    expect(hot[0]).toBeLessThan(neutral[0]);
    expect(() => softmaxWithTemperature([1, 2], 0)).toThrow(/температур/i);
    expect(() => softmaxWithTemperature([1, 2], -1)).toThrow(/температур/i);
  });

  it('top-k оставляет k самых вероятных и перенормирует', () => {
    const filtered = filterTopK([0.1, 0.2, 0.7], 2);
    expect(filtered[0]).toBe(0);
    expect(filtered[1]).toBeCloseTo(0.2222222222, 8);
    expect(filtered[2]).toBeCloseTo(0.7777777778, 8);
    expect(filterTopK([0.1, 0.9], 8)).toEqual([0.1, 0.9]);
  });

  it('top-p отрезает хвост по накопленной вероятности', () => {
    const base = [0.5, 0.3, 0.15, 0.05];
    expectCloseArray(filterTopP(base, 0.5), [1, 0, 0, 0]);
    expectCloseArray(filterTopP(base, 0.8), [0.625, 0.375, 0, 0]);
    expectCloseArray(filterTopP(base, 0.95), [
      0.5263157895, 0.3157894737, 0.1578947368, 0,
    ]);
    expectCloseArray(filterTopP(base, 1), base);
  });

  it('комбинирует температуру, top-k и top-p', () => {
    const dist = softenedDistribution([2, 1, 0, -1], {
      temperature: 1,
      topK: 3,
      topP: 1,
    });
    expect(dist).toHaveLength(4);
    expect(dist[3]).toBe(0);
    expect(dist.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expectCloseArray(dist.slice(0, 3), softmaxWithTemperature([2, 1, 0], 1));
  });

  it('сэмплирует по интервалам и корректно обрабатывает край rng = 1', () => {
    const probs = [0.2, 0.3, 0.5];
    expect(sampleIndex(probs, () => 0)).toBe(0);
    expect(sampleIndex(probs, () => 0.19)).toBe(0);
    expect(sampleIndex(probs, () => 0.2)).toBe(1);
    expect(sampleIndex(probs, () => 0.49)).toBe(1);
    expect(sampleIndex(probs, () => 0.5)).toBe(2);
    expect(sampleIndex(probs, () => 1)).toBe(2);
  });
});
