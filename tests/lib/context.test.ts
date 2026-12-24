import { describe, expect, it } from 'vitest';
import { summarizeContext } from '../../src/lib/context';

describe('бюджет контекстного окна', () => {
  it('суммирует токены и показывает остаток', () => {
    const result = summarizeContext([{ tokens: 100 }, { tokens: 250 }], 500);
    expect(result.used).toBe(350);
    expect(result.free).toBe(150);
    expect(result.overflow).toBe(0);
    expect(result.percent).toBe(70);
    expect(result.fits).toBe(true);
  });

  it('показывает переполнение, когда контекст не помещается', () => {
    const result = summarizeContext([{ tokens: 200 }, { tokens: 250 }], 300);
    expect(result.used).toBe(450);
    expect(result.free).toBe(0);
    expect(result.overflow).toBe(150);
    expect(result.percent).toBe(100);
    expect(result.fits).toBe(false);
  });

  it('пустой контекст занимает ноль токенов', () => {
    expect(summarizeContext([], 128000)).toEqual({
      used: 0,
      free: 128000,
      overflow: 0,
      percent: 0,
      fits: true,
    });
  });
});

