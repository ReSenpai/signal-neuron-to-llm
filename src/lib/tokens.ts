export interface TokenPiece {
  text: string;
  ids: number[];
}

export interface TokenizedDisplay {
  ids: number[];
  pieces: TokenPiece[];
}

let tokenizerPromise:
  | Promise<{
      encode: (text: string) => number[];
      decode: (tokens: number[]) => string;
    }>
  | null = null;

function loadTokenizer() {
  tokenizerPromise ??= import('gpt-tokenizer');
  return tokenizerPromise;
}

/**
 * Настоящий BPE-токенизатор o200k_base (семейство GPT-4o/4.1/5).
 * У других моделей словарь и разбиение отличаются.
 *
 * Байтовые токены могут делить один UTF-8 символ на части. Для показа такие
 * соседние токены объединяются в один видимый фрагмент, но их ID сохраняются.
 */
export async function tokenizeForDisplay(text: string): Promise<TokenizedDisplay> {
  if (text.length === 0) return { ids: [], pieces: [] };
  const { encode, decode } = await loadTokenizer();
  const ids = encode(text);
  const pieces: TokenPiece[] = [];
  let buffer: number[] = [];

  for (const id of ids) {
    buffer.push(id);
    const decoded = decode(buffer);
    if (!decoded.includes('\uFFFD')) {
      pieces.push({ text: decoded, ids: [...buffer] });
      buffer = [];
    }
  }
  if (buffer.length > 0) {
    pieces.push({ text: decode(buffer), ids: buffer });
  }
  return { ids, pieces };
}

/** Безопасный разбор ID токенов из пользовательского ввода. */
export function parseTokenIds(raw: string, limit = 40): number[] {
  return raw
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((piece) => Number(piece))
    .filter((value) => Number.isInteger(value) && value >= 0)
    .slice(0, limit);
}
