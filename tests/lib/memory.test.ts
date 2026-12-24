import { describe, expect, it } from 'vitest';
import {
  bitsToBytes,
  kvCacheBytes,
  kvCacheBytesPerToken,
  weightMemoryGB,
} from '../../src/lib/memory';

const LLAMA_3_8B_KV = {
  layers: 32,
  kvHeads: 8,
  headDim: 128,
  bytesPerElement: 2,
};

describe('память модели и KV-кэша', () => {
  it('переводит биты в байты и считает память весов', () => {
    expect(bitsToBytes(16)).toBe(2);
    expect(bitsToBytes(4)).toBe(0.5);
    expect(weightMemoryGB(7e9, 16)).toBe(14);
    expect(weightMemoryGB(7e9, 4)).toBe(3.5);
    expect(weightMemoryGB(671e9, 8)).toBeCloseTo(536.8, 6);
  });

  it('считает KV-кэш на токен для GQA-конфигурации Llama 3 8B', () => {
    expect(kvCacheBytesPerToken(LLAMA_3_8B_KV)).toBe(131072);
    expect(kvCacheBytes(8192, LLAMA_3_8B_KV)).toBe(1073741824);
  });

  it('показывает выигрыш GQA перед MHA в 4 раза', () => {
    const mha = { ...LLAMA_3_8B_KV, kvHeads: 32 };
    expect(kvCacheBytesPerToken(LLAMA_3_8B_KV)).toBe(
      kvCacheBytesPerToken(mha) / 4,
    );
  });
});

