import { describe, expect, it } from 'vitest';
import {
  causalAttentionMatrix,
  maskedSoftmax,
  topAttendedIndex,
} from '../../src/lib/attention';

describe('внимание с причинной маской', () => {
  it('маскирует будущие токены и нормирует строку', () => {
    const row = maskedSoftmax([1, 2, 3, 4, 5], 2);
    expect(row).toHaveLength(5);
    expect(row[3]).toBe(0);
    expect(row[4]).toBe(0);
    expect(row.slice(0, 3).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(row[2]).toBeGreaterThan(row[1]);
  });

  it('первый токен может смотреть только на себя', () => {
    expect(maskedSoftmax([5, 4, 3], 0)).toEqual([1, 0, 0]);
  });

  it('строит квадратную причинную матрицу из сырых оценок', () => {
    const matrix = causalAttentionMatrix([
      [2, 9, 9],
      [1, 3, 9],
      [0, 1, 2],
    ]);
    expect(matrix).toHaveLength(3);
    for (const [rowIndex, row] of matrix.entries()) {
      expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
      for (let column = rowIndex + 1; column < 3; column += 1) {
        expect(row[column]).toBe(0);
      }
    }
  });

  it('находит самый сильный источник внимания', () => {
    expect(topAttendedIndex([0.1, 0.7, 0.2])).toBe(1);
  });
});

