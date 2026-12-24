const LAYERS = [
  { x: 62, ys: [130, 200, 270, 340], r: 9 },
  { x: 198, ys: [104, 156, 208, 260, 312, 364], r: 8 },
  { x: 326, ys: [128, 184, 240, 296, 352], r: 8 },
  { x: 438, ys: [140, 208, 276, 344], r: 9 },
] as const;

const TONES = ['orange', 'blue', 'paper', 'lime'] as const;
const LIVE_PATH = [1, 2, 2, 0] as const;
const OUTPUTS = [
  { label: 'Paris', probability: 0.79, width: 46 },
  { label: 'London', probability: 0.14, width: 12 },
  { label: 'Rome', probability: 0.05, width: 5 },
  { label: '…', probability: 0.02, width: 3 },
] as const;

/**
 * Декоративная живая схема для титула: сигнал идёт по слоям,
 * а справа появляется распределение следующего токена.
 * Числа здесь иллюстративные — это не вывод реальной модели.
 */
export function HeroSignal() {
  return (
    <svg
      className="hero-signal-svg"
      viewBox="0 0 560 440"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <radialGradient id="hero-orb-orange" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff7a55" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ff7a55" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-orb-lime" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d8ff63" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#d8ff63" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="62" cy="235" r="145" fill="url(#hero-orb-orange)" />
      <circle cx="456" cy="238" r="130" fill="url(#hero-orb-lime)" />

      {/* Сетка-прицел */}
      {[100, 140, 180, 220, 260, 300, 340, 380].map((y) => (
        <line
          key={`grid-${y}`}
          x1="22"
          x2="558"
          y1={y}
          y2={y}
          stroke="rgba(235,240,230,0.045)"
          strokeWidth="1"
        />
      ))}
      {[90, 174, 260, 342, 426].map((x) => (
        <line
          key={`grid-x-${x}`}
          x1={x}
          x2={x}
          y1="80"
          y2="392"
          stroke="rgba(235,240,230,0.04)"
          strokeWidth="1"
        />
      ))}

      <text x="62" y="56" textAnchor="middle" className="hero-svg-label">
        ВХОД
      </text>
      <text x="262" y="56" textAnchor="middle" className="hero-svg-label">
        ВНИМАНИЕ + MLP
      </text>
      <text x="500" y="56" textAnchor="middle" className="hero-svg-label">
        СЛЕДУЮЩИЙ ТОКЕН
      </text>

      {/* Все связи */}
      {LAYERS.slice(0, -1).map((layer, layerIndex) =>
        layer.ys.map((y, fromIndex) =>
          LAYERS[layerIndex + 1].ys.map((nextY, toIndex) => (
            <line
              key={`edge-${layerIndex}-${fromIndex}-${toIndex}`}
              x1={layer.x}
              y1={y}
              x2={LAYERS[layerIndex + 1].x}
              y2={nextY}
              stroke="rgba(226,235,230,0.18)"
              strokeWidth="0.95"
            />
          )),
        ),
      )}

      {/* Выбранный путь: импульс бежит по тем же связям */}
      {LAYERS.slice(0, -1).map((layer, layerIndex) => {
        const fromIndex = LIVE_PATH[layerIndex];
        const toIndex = LIVE_PATH[layerIndex + 1];
        return (
          <g key={`live-${layerIndex}`}>
            <line
              x1={layer.x}
              y1={layer.ys[fromIndex]}
              x2={LAYERS[layerIndex + 1].x}
              y2={LAYERS[layerIndex + 1].ys[toIndex]}
              stroke="rgba(216,255,99,0.23)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1={layer.x}
              y1={layer.ys[fromIndex]}
              x2={LAYERS[layerIndex + 1].x}
              y2={LAYERS[layerIndex + 1].ys[toIndex]}
              className="hero-edge-live"
              stroke="#d8ff63"
              strokeWidth="2"
              strokeLinecap="round"
              style={{ animationDelay: `${layerIndex * -0.42}s` }}
            />
          </g>
        );
      })}

      {/* Нейроны */}
      {LAYERS.map((layer, layerIndex) =>
        layer.ys.map((y, nodeIndex) => {
          const isLive = LIVE_PATH[layerIndex] === nodeIndex;
          const tone = TONES[layerIndex];
          const isTopOutput = layerIndex === 3 && nodeIndex === 0;
          return (
            <g
              key={`node-${layerIndex}-${nodeIndex}`}
              className={`hero-node hero-node--${tone} ${isLive ? 'is-live' : ''}`}
            >
              {isLive && (
                <circle
                  cx={layer.x}
                  cy={y}
                  r={layer.r + 10}
                  className="hero-node-halo"
                />
              )}
              <circle
                cx={layer.x}
                cy={y}
                r={isTopOutput ? layer.r + 2 : layer.r}
                className="hero-node-dot"
              />
              <circle
                cx={layer.x}
                cy={y}
                r={Math.max(2, layer.r - 5.5)}
                className="hero-node-core"
              />
            </g>
          );
        }),
      )}

      {/* Распределение справа */}
      {OUTPUTS.map((output, index) => {
        const y = LAYERS[3].ys[index];
        return (
          <g key={output.label}>
            <text x="462" y={y - 17} className="hero-output-label">
              {output.label}
            </text>
            <text x="552" y={y - 17} textAnchor="end" className="hero-output-pct">
              {Math.round(output.probability * 100)}%
            </text>
            <rect
              x="462"
              y={y + 6}
              width="76"
              height="6"
              rx="3"
              fill="rgba(235,240,230,0.09)"
            />
            <rect
              x="462"
              y={y + 6}
              width={output.width}
              height="6"
              rx="3"
              fill={index === 0 ? '#d8ff63' : 'rgba(140,155,255,0.65)'}
            />
          </g>
        );
      })}

      <text x="28" y="410" className="hero-svg-foot">
        сигнал →
      </text>
      <text x="532" y="410" textAnchor="end" className="hero-svg-foot">
        P(токен | контекст)
      </text>
      <text x="280" y="410" textAnchor="middle" className="hero-svg-foot">
        один прямой проход
      </text>
    </svg>
  );
}

