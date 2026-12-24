export interface KvCacheConfig {
  layers: number;
  kvHeads: number;
  headDim: number;
  bytesPerElement: number;
}

/** Байт на параметр: 16 бит → 2 байта, 4 бита → 0.5 байта. */
export function bitsToBytes(bits: number): number {
  if (!Number.isFinite(bits) || bits <= 0) {
    throw new Error('Число бит должно быть положительным');
  }
  return bits / 8;
}

/** Память только весов в десятичных ГБ: params × bytes / 10^9. */
export function weightMemoryGB(params: number, bits: number): number {
  return (params * bitsToBytes(bits)) / 1e9;
}

/**
 * KV-кэш хранит ключ и значение для каждого слоя, каждой KV-головы,
 * каждого измерения головы и каждого токена. Отсюда множитель 2.
 */
export function kvCacheBytesPerToken(config: KvCacheConfig): number {
  return (
    2 *
    config.layers *
    config.kvHeads *
    config.headDim *
    config.bytesPerElement
  );
}

export function kvCacheBytes(tokens: number, config: KvCacheConfig): number {
  return Math.max(0, tokens) * kvCacheBytesPerToken(config);
}

