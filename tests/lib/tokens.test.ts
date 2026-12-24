import { describe, expect, it } from 'vitest';
import { tokenizeForDisplay } from '../../src/lib/tokens';

describe('реальный BPE-токенизатор o200k_base', () => {
  it('разбивает русскую фразу на 10 токенов и собирает её обратно', async () => {
    const text = 'Нейросети учатся на примерах.';
    const result = await tokenizeForDisplay(text);
    expect(result.ids).toHaveLength(10);
    expect(result.ids[0]).toBe(3818);
    expect(result.pieces.flatMap((piece) => piece.ids)).toEqual(result.ids);
    expect(result.pieces.map((piece) => piece.text).join('')).toBe(text);
    expect(result.pieces.every((piece) => piece.ids.length >= 1)).toBe(true);
    expect(result.pieces.every((piece) => piece.text.length > 0)).toBe(true);
  });

  it('возвращает пустой результат для пустой строки', async () => {
    await expect(tokenizeForDisplay('')).resolves.toEqual({ ids: [], pieces: [] });
  });

  it('корректно склеивает несколько байтовых токенов одного символа', async () => {
    const text = 'Привет, мир! 42';
    const result = await tokenizeForDisplay(text);
    expect(result.pieces.map((piece) => piece.text).join('')).toBe(text);
    expect(result.ids.length).toBeGreaterThan(3);
  });
});
