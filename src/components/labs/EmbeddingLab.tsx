import { useMemo, useState } from 'react';
import {
  EMBEDDING_WORDS,
  analogy,
  nearestWords,
  type WordVector,
} from '../../lib/embeddings';
import { formatNumber, formatPercent } from '../../lib/format';
import { VizPanel } from '../ui/VizPanel';

type ClusterId = WordVector['cluster'];
type AnalogyId = 'roles' | 'geo';

const CLUSTERS: Record<
  ClusterId,
  { label: string; tone: 'orange' | 'blue' | 'lime' | 'sky'; color: string }
> = {
  animals: { label: 'Животные', tone: 'orange', color: '#ff7a55' },
  roles: { label: 'Люди и роли', tone: 'blue', color: '#8c9bff' },
  places: { label: 'География', tone: 'lime', color: '#d8ff63' },
  motion: { label: 'Движение', tone: 'sky', color: '#5cd7ff' },
};

const ANALOGIES: {
  id: AnalogyId;
  label: string;
  a: string;
  b: string;
  c: string;
}[] = [
  { id: 'roles', label: 'Роли', a: 'король', b: 'мужчина', c: 'женщина' },
  { id: 'geo', label: 'География', a: 'Париж', b: 'Франция', c: 'Россия' },
];

const W = 600;
const H = 400;
const px = (x: number) => ((x + 1) / 2) * W;
const py = (y: number) => ((1 - y) / 2) * H;

function findWord(word: string): WordVector {
  const found = EMBEDDING_WORDS.find((item) => item.word === word);
  if (!found) throw new Error(`Слово «${word}» не найдено на карте`);
  return found;
}

export default function EmbeddingLab() {
  const [selected, setSelected] = useState('король');
  const [analogyId, setAnalogyId] = useState<AnalogyId>('roles');

  const neighbors = useMemo(() => nearestWords(selected, 4), [selected]);
  const config = ANALOGIES.find((item) => item.id === analogyId) ?? ANALOGIES[0];
  const result = useMemo(
    () => analogy(config.a, config.b, config.c),
    [config],
  );
  const wordA = findWord(config.a);
  const wordB = findWord(config.b);
  const wordC = findWord(config.c);

  const clusters = useMemo(
    () =>
      (Object.keys(CLUSTERS) as ClusterId[]).map((id) => {
        const words = EMBEDDING_WORDS.filter((word) => word.cluster === id);
        const xs = words.map((word) => word.x);
        const ys = words.map((word) => word.y);
        const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
        const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;
        const rx = ((Math.max(...xs) - Math.min(...xs)) / 2 + 0.17) / 2 * W;
        const ry = ((Math.max(...ys) - Math.min(...ys)) / 2 + 0.1) / 2 * H;
        return { id, cx: px(centerX), cy: py(centerY), rx, ry };
      }),
    [],
  );

  return (
    <VizPanel
      label="Карта эмбеддингов"
      badge="УЧЕБНЫЕ ВЕКТОРЫ · 2D-ПРОЕКЦИЯ"
      tone="blue"
    >
      <div className="embedding-layout">
        <div className="embedding-map-column">
          <div className="embedding-map" role="group" aria-label="Карта слов">
            <svg
              className="embedding-map-bg"
              viewBox={`0 0 ${W} ${H}`}
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              <defs>
                <pattern id="embed-grid" width="60" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M60 0H0V40"
                    fill="none"
                    stroke="rgba(235,240,230,0.065)"
                    strokeWidth="1"
                  />
                </pattern>
                <marker
                  id="embed-arrow-lime"
                  markerWidth="9"
                  markerHeight="9"
                  refX="7"
                  refY="4.5"
                  orient="auto"
                >
                  <path d="M0 0L9 4.5L0 9Z" fill="#d8ff63" />
                </marker>
                <marker
                  id="embed-arrow-sky"
                  markerWidth="9"
                  markerHeight="9"
                  refX="7"
                  refY="4.5"
                  orient="auto"
                >
                  <path d="M0 0L9 4.5L0 9Z" fill="#5cd7ff" />
                </marker>
              </defs>
              <rect width={W} height={H} fill="url(#embed-grid)" />
              {[0.25, 0.5, 0.75].map((fraction) => (
                <g key={fraction}>
                  <line
                    x1={fraction * W}
                    x2={fraction * W}
                    y1="0"
                    y2={H}
                    stroke="rgba(235,240,230,0.08)"
                    strokeWidth="1"
                  />
                  <line
                    x1="0"
                    x2={W}
                    y1={fraction * H}
                    y2={fraction * H}
                    stroke="rgba(235,240,230,0.08)"
                    strokeWidth="1"
                  />
                </g>
              ))}
              {clusters.map((cluster) => (
                <ellipse
                  key={cluster.id}
                  cx={cluster.cx}
                  cy={cluster.cy}
                  rx={cluster.rx}
                  ry={cluster.ry}
                  fill={CLUSTERS[cluster.id].color}
                  fillOpacity="0.055"
                  stroke={CLUSTERS[cluster.id].color}
                  strokeOpacity="0.24"
                  strokeWidth="1.3"
                  strokeDasharray="4 7"
                />
              ))}
              <line
                x1={px(wordB.x)}
                y1={py(wordB.y)}
                x2={px(wordA.x)}
                y2={py(wordA.y)}
                stroke="#d8ff63"
                strokeWidth="2.1"
                strokeDasharray="3 6"
                markerEnd="url(#embed-arrow-lime)"
                opacity="0.9"
              />
              <line
                x1={px(wordC.x)}
                y1={py(wordC.y)}
                x2={px(result.x)}
                y2={py(result.y)}
                stroke="#5cd7ff"
                strokeWidth="2.1"
                strokeDasharray="3 6"
                markerEnd="url(#embed-arrow-sky)"
                opacity="0.9"
              />
              <text x="16" y="25" className="embedding-axis-label">
                условная ось 2 ↑
              </text>
              <text x={W - 15} y={H - 12} textAnchor="end" className="embedding-axis-label">
                условная ось 1 →
              </text>
            </svg>

            {EMBEDDING_WORDS.map((word) => (
              <button
                key={word.word}
                type="button"
                className="word-pin"
                data-cluster={word.cluster}
                data-analogy={
                  [config.a, config.b, config.c, result.word].includes(word.word)
                    ? 'true'
                    : undefined
                }
                aria-pressed={selected === word.word}
                style={{
                  left: `${((word.x + 1) / 2) * 100}%`,
                  top: `${((1 - word.y) / 2) * 100}%`,
                }}
                onClick={() => setSelected(word.word)}
              >
                <span className="word-pin-dot" aria-hidden="true" />
                {word.word}
              </button>
            ))}
          </div>

          <div className="embedding-legend" aria-label="Кластеры слов">
            {(Object.keys(CLUSTERS) as ClusterId[]).map((id) => (
              <span key={id} className="cluster-legend" data-tone={CLUSTERS[id].tone}>
                <i aria-hidden="true" />
                {CLUSTERS[id].label}
              </span>
            ))}
            <span className="embedding-caption">
              19 слов · 2 координаты из тысяч
            </span>
          </div>
        </div>

        <aside className="embedding-side">
          <div className="neighbours-card">
            <div className="side-card-head">
              <h3>Ближайшие к «{selected}»</h3>
              <span className="micro-label">cos</span>
            </div>
            <p className="micro-copy">
              Косинус угла между векторами: 1 — одинаковое направление.
            </p>
            <ol className="neighbour-list" aria-label="Ближайшие соседи">
              {neighbors.map((neighbor) => (
                <li key={neighbor.word}>
                  <span className="neighbour-word">{neighbor.word}</span>
                  <span className="neighbour-track" aria-hidden="true">
                    <span
                      style={{
                        width: `${Math.max(3, Math.max(0, neighbor.similarity) * 100)}%`,
                      }}
                    />
                  </span>
                  <span className="neighbour-score">
                    {formatNumber(neighbor.similarity, 2)}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="analogy-card">
            <div className="side-card-head">
              <h3>Векторная аналогия</h3>
              <div className="mini-switch" role="group" aria-label="Пример аналогии">
                {ANALOGIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="segment-button segment-button--small"
                    aria-pressed={analogyId === item.id}
                    onClick={() => setAnalogyId(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="analogy-formula">
              <span>{config.a}</span>
              <span className="analogy-op">−</span>
              <span>{config.b}</span>
              <span className="analogy-op">+</span>
              <span>{config.c}</span>
              <span className="analogy-op">≈</span>
              <output className="analogy-result" aria-label="Результат аналогии">
                {result.word}
              </output>
            </div>
            <p className="micro-copy">
              Ближайшее слово к точке{' '}
              <span className="inline-coord">
                [{formatNumber(result.x, 2)}; {formatNumber(result.y, 2)}]
              </span>
              . Сходство: {formatPercent(result.similarity, 0)}.
            </p>
          </div>
        </aside>
      </div>
    </VizPanel>
  );
}

