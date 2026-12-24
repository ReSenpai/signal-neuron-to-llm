export interface WordVector {
  word: string;
  x: number;
  y: number;
  cluster: 'animals' | 'roles' | 'places' | 'motion';
}

export interface Neighbour {
  word: string;
  x: number;
  y: number;
  cluster: WordVector['cluster'];
  similarity: number;
}

/**
 * Учебные двумерные векторы. Это не фрагмент реальной таблицы эмбеддингов:
 * настоящие модели хранят тысячи измерений, а координаты здесь подобраны так,
 * чтобы наглядно показать кластеры и векторную аналогию.
 */
export const EMBEDDING_WORDS: readonly WordVector[] = [
  { word: 'кот', x: 0.65, y: 0.3, cluster: 'animals' },
  { word: 'кошка', x: 0.6, y: 0.385, cluster: 'animals' },
  { word: 'собака', x: 0.47, y: 0.52, cluster: 'animals' },
  { word: 'щенок', x: 0.38, y: 0.64, cluster: 'animals' },
  { word: 'тигр', x: 0.28, y: 0.35, cluster: 'animals' },
  { word: 'король', x: -0.58, y: 0.55, cluster: 'roles' },
  { word: 'королева', x: -0.5, y: 0.65, cluster: 'roles' },
  { word: 'мужчина', x: -0.36, y: 0, cluster: 'roles' },
  { word: 'женщина', x: -0.28, y: 0.1, cluster: 'roles' },
  { word: 'Париж', x: -0.12, y: -0.66, cluster: 'places' },
  { word: 'Франция', x: -0.22, y: -0.55, cluster: 'places' },
  { word: 'Москва', x: 0.08, y: -0.72, cluster: 'places' },
  { word: 'Россия', x: 0.17, y: -0.63, cluster: 'places' },
  { word: 'столица', x: 0, y: -0.38, cluster: 'places' },
  { word: 'город', x: 0.07, y: -0.43, cluster: 'places' },
  { word: 'быстро', x: 0.74, y: -0.35, cluster: 'motion' },
  { word: 'медленно', x: 0.64, y: -0.22, cluster: 'motion' },
  { word: 'бежать', x: 0.84, y: -0.24, cluster: 'motion' },
  { word: 'идти', x: 0.65, y: -0.45, cluster: 'motion' },
];

export function cosineSimilarity(
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  const lengthA = Math.hypot(a.x, a.y);
  const lengthB = Math.hypot(b.x, b.y);
  if (lengthA === 0 || lengthB === 0) {
    throw new Error('Косинусная близость не определена для нулевого вектора');
  }
  return (a.x * b.x + a.y * b.y) / (lengthA * lengthB);
}

export function nearestWords(word: string, count = 4): Neighbour[] {
  const source = EMBEDDING_WORDS.find((item) => item.word === word);
  if (!source) throw new Error(`Слово «${word}» отсутствует на учебной карте`);
  return EMBEDDING_WORDS.filter((item) => item.word !== word)
    .map((item) => ({ ...item, similarity: cosineSimilarity(source, item) }))
    .sort((a, b) => b.similarity - a.similarity || a.word.localeCompare(b.word, 'ru'))
    .slice(0, Math.max(0, count));
}

/**
 * Векторная арифметика: a − b + c, затем ближайшее слово учебного словаря.
 * В реальных моделях направление тоже часто несёт устойчивый смысл,
 * но результат зависит от модели и не гарантирован.
 */
export function analogy(a: string, b: string, c: string): Neighbour {
  const wordA = EMBEDDING_WORDS.find((item) => item.word === a);
  const wordB = EMBEDDING_WORDS.find((item) => item.word === b);
  const wordC = EMBEDDING_WORDS.find((item) => item.word === c);
  if (!wordA || !wordB || !wordC) throw new Error('Слово для аналогии не найдено');
  const target = {
    x: wordA.x - wordB.x + wordC.x,
    y: wordA.y - wordB.y + wordC.y,
  };
  const candidates = EMBEDDING_WORDS.filter(
    (item) => ![a, b, c].includes(item.word),
  ).map((item) => ({ ...item, similarity: cosineSimilarity(target, item) }));
  candidates.sort(
    (first, second) =>
      second.similarity - first.similarity ||
      first.word.localeCompare(second.word, 'ru'),
  );
  return candidates[0];
}

