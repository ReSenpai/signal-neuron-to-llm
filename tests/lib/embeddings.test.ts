import { describe, expect, it } from 'vitest';
import {
  EMBEDDING_WORDS,
  analogy,
  cosineSimilarity,
  nearestWords,
} from '../../src/lib/embeddings';

describe('учебные эмбеддинги', () => {
  it('косинусная близость ведёт себя как ожидается', () => {
    expect(cosineSimilarity({ x: 1, y: 0 }, { x: 1, y: 0 })).toBeCloseTo(1, 10);
    expect(cosineSimilarity({ x: 1, y: 0 }, { x: 0, y: 1 })).toBeCloseTo(0, 10);
    expect(cosineSimilarity({ x: 1, y: 0 }, { x: -1, y: 0 })).toBeCloseTo(-1, 10);
    expect(() => cosineSimilarity({ x: 0, y: 0 }, { x: 1, y: 0 })).toThrow(/нулев/i);
  });

  it('возвращает ближайших соседей без самого слова, по убыванию', () => {
    const neighbours = nearestWords('король', 4);
    expect(neighbours).toHaveLength(4);
    expect(neighbours.every((item) => item.word !== 'король')).toBe(true);
    expect(neighbours[0].word).toBe('королева');
    for (let i = 1; i < neighbours.length; i += 1) {
      expect(neighbours[i - 1].similarity).toBeGreaterThanOrEqual(
        neighbours[i].similarity,
      );
    }
  });

  it('решает аналогию «король − мужчина + женщина»', () => {
    const result = analogy('король', 'мужчина', 'женщина');
    expect(result.word).toBe('королева');
    expect(result.similarity).toBeCloseTo(1, 10);
  });

  it('содержит слова из нескольких смысловых кластеров', () => {
    expect(EMBEDDING_WORDS.length).toBeGreaterThanOrEqual(15);
    expect(new Set(EMBEDDING_WORDS.map((item) => item.word)).size).toBe(
      EMBEDDING_WORDS.length,
    );
  });
});

