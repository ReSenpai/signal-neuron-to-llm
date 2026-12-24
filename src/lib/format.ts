const numberCache = new Map<string, Intl.NumberFormat>();

function formatter(digits: number): Intl.NumberFormat {
  const key = String(digits);
  let instance = numberCache.get(key);
  if (!instance) {
    instance = new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    numberCache.set(key, instance);
  }
  return instance;
}

/** Число в русской записи с обычными пробелами между разрядами. */
export function formatNumber(value: number, digits = 0): string {
  return formatter(digits).format(value).replace(/[\u00a0\u202f]/g, ' ');
}

export function formatSigned(value: number, digits = 2): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${formatNumber(Math.abs(value), digits)}`;
}

/** Доля 0…1 в проценты: 0.776 → «78%». */
export function formatPercent(fraction: number, digits = 0): string {
  return `${formatNumber(fraction * 100, digits)}%`;
}

/** Байты в десятичных ГБ (10⁹ байт) — так проще сверять с формулой. */
export function formatGB(bytes: number): string {
  const gb = bytes / 1e9;
  return `${formatNumber(gb, gb < 10 ? 2 : gb < 100 ? 1 : 0)} ГБ`;
}

export function formatBytesBinary(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${formatNumber(bytes / 1024 ** 3, 2)} ГиБ`;
  if (bytes >= 1024 ** 2) return `${formatNumber(bytes / 1024 ** 2, 0)} МиБ`;
  if (bytes >= 1024) return `${formatNumber(bytes / 1024, 0)} КиБ`;
  return `${formatNumber(bytes, 0)} Б`;
}

