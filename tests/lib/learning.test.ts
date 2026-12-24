import { describe, expect, it } from 'vitest';
import {
  EXACT_LINE_POINTS,
  gradientStep,
  linearGradients,
  linearLoss,
  trainLine,
} from '../../src/lib/learning';

describe('обучение прямой через градиентный спуск', () => {
  it('считает MSE и градиенты по всем точкам', () => {
    expect(linearLoss(EXACT_LINE_POINTS, { w: 0, b: 0 })).toBe(33);
    expect(linearGradients(EXACT_LINE_POINTS, { w: 0, b: 0 })).toEqual({
      w: -28,
      b: -10,
    });
    expect(linearGradients(EXACT_LINE_POINTS, { w: 2, b: 1 })).toEqual({
      w: 0,
      b: 0,
    });
  });

  it('один шаг уменьшает ошибку и сдвигает параметры против градиента', () => {
    const initial = { w: 0, b: 0 };
    const next = gradientStep(EXACT_LINE_POINTS, initial, 0.01);
    expect(next.w).toBeCloseTo(0.28, 10);
    expect(next.b).toBeCloseTo(0.1, 10);
    expect(linearLoss(EXACT_LINE_POINTS, next)).toBeLessThan(
      linearLoss(EXACT_LINE_POINTS, initial),
    );
  });

  it('за 400 шагов приходит к прямой y = 2x + 1 и хранит историю ошибки', () => {
    const result = trainLine(EXACT_LINE_POINTS, { w: 0, b: 0 }, 0.03, 400);
    expect(result.history).toHaveLength(401);
    expect(result.history[0]).toBe(33);
    expect(result.history.at(-1)).toBeLessThan(0.01);
    expect(result.params.w).toBeCloseTo(2, 2);
    expect(result.params.b).toBeCloseTo(1, 2);
    expect(result.history.at(-1)).toBeLessThan(result.history[0]);
  });
});

