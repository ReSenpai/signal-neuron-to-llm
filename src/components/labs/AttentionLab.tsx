import { useMemo, useState } from 'react';
import {
  causalAttentionMatrix,
  topAttendedIndex,
} from '../../lib/attention';
import { formatNumber, formatPercent } from '../../lib/format';
import { VizPanel } from '../ui/VizPanel';

export const ATTENTION_TOKENS = [
  'Кот',
  'не',
  'съел',
  'рыбу',
  'потому',
  'что',
  'она',
  'была',
  'сытой',
] as const;

/** Сырые учебные оценки Q·Kᵀ/√dₖ. Каждая строка — один токен-запрос. */
const RAW_SCORES: readonly (readonly number[])[] = [
  [1.2],
  [0.1, 1.0],
  [0.5, -0.2, 0.7],
  [0.0, 0.0, 1.1, 0.4],
  [0.2, -0.3, 0.4, 0.5, 0.8],
  [0.1, 0.0, 0.3, 0.2, 0.7, 0.9],
  [0.2, 0.0, 0.3, 3.4, 0.1, 0.0, 1.1],
  [0.2, 0.0, 0.3, 1.2, 0.1, 0.0, 2.2, 0.8],
  [0.3, 0.0, 0.4, 1.6, 0.3, 0.1, 2.8, 1.0, 0.2],
];

const N = ATTENTION_TOKENS.length;
const ATTENTION = causalAttentionMatrix(
  RAW_SCORES.map((row) => [...row, ...Array(N - row.length).fill(0)]),
);

function arcPath(source: number, target: number, weight: number): string {
  const x1 = ((source + 0.5) / N) * 620;
  const x2 = ((target + 0.5) / N) * 620;
  const baseY = 130;
  const lift = 26 + 88 * weight;
  const midX = (x1 + x2) / 2;
  return `M${x1.toFixed(1)} ${baseY} Q${midX.toFixed(1)} ${(baseY - lift).toFixed(1)} ${x2.toFixed(1)} ${baseY}`;
}

export default function AttentionLab() {
  const [selected, setSelected] = useState(6);
  const weights = ATTENTION[selected];
  const topIndex = topAttendedIndex(weights);
  const topShare = weights[topIndex] ?? 0;

  const ranked = useMemo(
    () =>
      weights
        .slice(0, selected + 1)
        .map((weight, index) => ({ weight, index, token: ATTENTION_TOKENS[index] }))
        .sort((a, b) => b.weight - a.weight),
    [selected, weights],
  );

  const arcs = weights
    .map((weight, source) => ({ weight, source }))
    .filter(({ source, weight }) => source !== selected && weight > 0.012);

  return (
    <VizPanel
      label="Веса внимания"
      badge="УЧЕБНАЯ МАТРИЦА · 1 ГОЛОВА"
      tone="blue"
    >
      <div className="attention-topline">
        <p className="attention-instruction">
          Нажмите на токен и посмотрите, <strong>откуда</strong> он берёт информацию.
        </p>
        <span className="micro-label">причинная маска: только прошлое →</span>
      </div>

      <div className="attention-scroll">
        <div className="attention-canvas">
          <div
            className="attention-tokens"
            role="group"
            aria-label="Выберите токен-запрос"
          >
            {ATTENTION_TOKENS.map((token, index) => (
              <button
                key={`${token}-${index}`}
                type="button"
                className="attention-token"
                aria-pressed={selected === index}
                data-future={index > selected ? 'true' : undefined}
                onClick={() => setSelected(index)}
              >
                {token}
              </button>
            ))}
          </div>

          <svg
            className="attention-arcs"
            viewBox="0 0 620 138"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="attention-top-arc" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#5cd7ff" />
                <stop offset="100%" stopColor="#d8ff63" />
              </linearGradient>
            </defs>
            <line
              x1="0"
              y1="130"
              x2="620"
              y2="130"
              stroke="rgba(235,240,230,0.17)"
              strokeWidth="1"
            />
            {arcs.map(({ source, weight }) => (
              <path
                key={source}
                d={arcPath(source, selected, weight)}
                fill="none"
                stroke={source === topIndex ? 'url(#attention-top-arc)' : '#5cd7ff'}
                strokeWidth={1 + weight * 10.5}
                strokeLinecap="round"
                opacity={0.24 + weight * 0.86}
              />
            ))}
            {arcs.map(({ source, weight }) =>
              weight > 0.045 ? (
                <circle
                  key={`dot-${source}`}
                  cx={((source + 0.5) / N) * 620}
                  cy="130"
                  r={3 + weight * 2}
                  fill={source === topIndex ? '#d8ff63' : '#8c9bff'}
                />
              ) : null,
            )}
            <circle cx={((selected + 0.5) / N) * 620} cy="130" r="6" fill="#ff7651" />
            <circle
              cx={((selected + 0.5) / N) * 620}
              cy="130"
              r="11"
              fill="none"
              stroke="#ff7651"
              strokeOpacity="0.38"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </div>

      <div className="attention-summary">
        <div className="attention-summary-main">
          <span className="micro-label">Сильнее всего</span>
          <p className="attention-answer">
            <span className="query-token">{ATTENTION_TOKENS[selected]}</span>
            <span className="attention-arrow" aria-hidden="true">
              смотрит на
            </span>
            <output className="source-token" aria-label="Главный источник внимания">
              {ATTENTION_TOKENS[topIndex]}
            </output>
          </p>
        </div>
        <div className="attention-share-card">
          <span className="micro-label">Доля внимания</span>
          <output
            className="attention-share"
            aria-label="Доля главного источника"
            data-value={(topShare * 100).toFixed(2)}
          >
            {formatPercent(topShare, 0)}
          </output>
        </div>
      </div>

      <div className="attention-bars">
        <div className="attention-bars-head">
          <span className="micro-label">Все источники · {ATTENTION_TOKENS[selected]}</span>
          <span className="micro-label">
            всего {selected + 1} из {N}
          </span>
        </div>
        <ol className="attention-bar-list">
          {ranked.map(({ token, weight, index }, rank) => (
            <li key={`${token}-${index}`} data-top={rank === 0 ? 'true' : undefined}>
              <span className="attention-bar-token">{token}</span>
              <span className="attention-bar-track" aria-hidden="true">
                <span style={{ width: `${Math.max(1.2, weight * 100)}%` }} />
              </span>
              <span className="attention-bar-value">{formatPercent(weight, 0)}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className="attention-footnote">
        <span className="micro-label">Формула</span>
        <code>softmax(QKᵀ / √dₖ) · V</code>
        <span>
          Q — запрос, K — ключ, V — значение. Веса на схеме учебные; в реальной
          модели голов внимания много и они разные.
        </span>
      </p>
    </VizPanel>
  );
}
