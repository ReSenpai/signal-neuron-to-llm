export interface TokenBudgetResult {
  used: number;
  free: number;
  overflow: number;
  percent: number;
  fits: boolean;
}

/**
 * Суммирует токены в окне. percent ограничен сотней, а overflow показывает,
 * сколько именно токенов не помещается в окно.
 */
export function summarizeContext(
  items: readonly { tokens: number }[],
  windowTokens: number,
): TokenBudgetResult {
  const limit = Math.max(0, windowTokens);
  const used = items.reduce((sum, item) => sum + Math.max(0, item.tokens), 0);
  const overflow = Math.max(0, used - limit);
  const free = Math.max(0, limit - used);
  const percent =
    limit === 0 ? (used > 0 ? 100 : 0) : Math.min(100, (used / limit) * 100);
  return { used, free, overflow, percent, fits: used <= limit };
}

