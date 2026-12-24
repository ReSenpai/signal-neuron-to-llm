import { useCallback, useEffect, useState } from 'react';
import {
  EXACT_LINE_POINTS,
  gradientStep,
  linearGradients,
  linearLoss,
  type LineParams,
} from '../../lib/learning';
import { formatNumber, formatSigned } from '../../lib/format';
import { RangeControl } from '../ui/RangeControl';
import { VizPanel } from '../ui/VizPanel';

const INITIAL_PARAMS: LineParams = { w: -0.5, b: 4.5 };
const MAX_STEPS = 300;
const CONVERGED_LOSS = 0.0005;

interface TrainingState {
  params: LineParams;
  history: number[];
  steps: number;
}

function initialState(): TrainingState {
  return {
    params: { ...INITIAL_PARAMS },
    history: [linearLoss(EXACT_LINE_POINTS, INITIAL_PARAMS)],
    steps: 0,
  };
}

export default function LearningLab() {
  const [training, setTraining] = useState<TrainingState>(initialState);
  const [learningRate, setLearningRate] = useState(0.03);
  const [running, setRunning] = useState(false);

  const loss = training.history[training.history.length - 1];
  const gradient = linearGradients(EXACT_LINE_POINTS, training.params);

  const takeStep = useCallback(() => {
    setTraining((previous) => {
      if (previous.steps >= MAX_STEPS) return previous;
      const params = gradientStep(EXACT_LINE_POINTS, previous.params, learningRate);
      return {
        params,
        history: [...previous.history, linearLoss(EXACT_LINE_POINTS, params)],
        steps: previous.steps + 1,
      };
    });
  }, [learningRate]);

  useEffect(() => {
    if (!running) return undefined;
    if (training.steps >= MAX_STEPS || loss <= CONVERGED_LOSS) {
      setRunning(false);
      return undefined;
    }
    const timer = window.setTimeout(takeStep, 150);
    return () => window.clearTimeout(timer);
  }, [loss, running, takeStep, training.steps]);

  function reset() {
    setRunning(false);
    setTraining(initialState());
  }

  const reachedLimit = training.steps >= MAX_STEPS || loss <= CONVERGED_LOSS;

  return (
    <VizPanel
      label="Градиентный спуск"
      badge="5 УЧЕБНЫХ ТОЧЕК · 2 ПАРАМЕТРА"
      tone="orange"
      actions={
        <span className="live-pill">
          <span className="live-dot" aria-hidden="true" />
          шаг за шагом
        </span>
      }
    >
      <div className="learning-layout">
        <div className="learning-plot-card">
          <LinePlot params={training.params} />
          <div className="chart-legend">
            <span>
              <i className="legend-dot legend-dot--data" aria-hidden="true" />
              данные
            </span>
            <span>
              <i className="legend-line legend-line--model" aria-hidden="true" />
              предсказание
            </span>
            <span>
              <i className="legend-line legend-line--initial" aria-hidden="true" />
              старт
            </span>
            <span>
              <i className="legend-line legend-line--residual" aria-hidden="true" />
              ошибки
            </span>
          </div>
        </div>

        <div className="learning-side">
          <div className="learning-metrics">
            <div className="metric-card">
              <span className="micro-label">Ошибка MSE</span>
              <output
                className="metric-value metric-value--orange"
                aria-label="Ошибка MSE"
                data-value={loss.toFixed(8)}
              >
                {formatNumber(loss, loss < 1 ? 3 : 2)}
              </output>
              <span className="metric-unit">меньше — лучше</span>
            </div>
            <div className="metric-card">
              <span className="micro-label">Шагов обучения</span>
              <strong className="metric-value">{training.steps}</strong>
              <span className="metric-unit">из {MAX_STEPS}</span>
            </div>
          </div>

          <div className="loss-chart-card">
            <div className="loss-chart-head">
              <span className="micro-label">Кривая ошибки</span>
              <span className="loss-chart-now">MSE {formatNumber(loss, loss < 1 ? 3 : 2)}</span>
            </div>
            <LossChart history={training.history} />
          </div>

          <div className="learning-params">
            <span>
              <i>w</i> = <strong>{formatSigned(training.params.w, 2)}</strong>
            </span>
            <span>
              <i>b</i> = <strong>{formatSigned(training.params.b, 2)}</strong>
            </span>
            <span className="learning-model">
              ŷ = {formatSigned(training.params.w, 2)}x {formatSigned(training.params.b, 2)}
            </span>
          </div>
        </div>
      </div>

      <div className="learning-bottom">
        <div className="learning-controls">
          <RangeControl
            label="Скорость обучения η"
            value={learningRate}
            min={0.005}
            max={0.08}
            step={0.005}
            onChange={setLearningRate}
            display={formatNumber(learningRate, 3)}
            tone="orange"
          />
          <div className="learning-buttons">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={takeStep}
              disabled={training.steps >= MAX_STEPS}
            >
              Шаг обучения
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setRunning((value) => !value)}
              disabled={!running && reachedLimit}
            >
              {running ? 'Пауза' : 'Обучать'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
              Сбросить
            </button>
          </div>
        </div>

        <div className="learning-gradient">
          <div className="gradient-row">
            <span className="micro-label">Градиенты сейчас</span>
            <span className="gradient-chip">
              ∂L/∂w = {formatSigned(gradient.w, 2)}
            </span>
            <span className="gradient-chip">∂L/∂b = {formatSigned(gradient.b, 2)}</span>
          </div>
          <p className="gradient-rule">
            <span aria-hidden="true">←</span> параметры шагают <strong>против</strong>{' '}
            градиента: <code>w ← w − η·∂L/∂w</code>
          </p>
        </div>
      </div>
    </VizPanel>
  );
}

const WIDTH = 430;
const HEIGHT = 310;
const MARGIN = { left: 42, right: 16, top: 18, bottom: 36 };
const Y_MAX = 11;
const X_MIN = -0.25;
const X_MAX = 4.25;

function LinePlot({ params }: { params: LineParams }) {
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const mapX = (x: number) =>
    MARGIN.left + ((x - X_MIN) / (X_MAX - X_MIN)) * plotWidth;
  const mapY = (y: number) =>
    MARGIN.top + (1 - (y - 0) / Y_MAX) * plotHeight;

  const yTicks = [0, 2, 4, 6, 8, 10];
  const xTicks = [0, 1, 2, 3, 4];
  const lineStart = { x: X_MIN, y: params.w * X_MIN + params.b };
  const lineEnd = { x: X_MAX, y: params.w * X_MAX + params.b };
  const initialStart = { x: X_MIN, y: INITIAL_PARAMS.w * X_MIN + INITIAL_PARAMS.b };
  const initialEnd = { x: X_MAX, y: INITIAL_PARAMS.w * X_MAX + INITIAL_PARAMS.b };

  return (
    <svg
      className="line-plot"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`График: текущая прямая y = ${formatNumber(params.w, 2)}x + ${formatNumber(params.b, 2)} приближается к пяти точкам`}
    >
      <defs>
        <linearGradient id="plot-line-glow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ff8a62" />
          <stop offset="100%" stopColor="#ffd06a" />
        </linearGradient>
      </defs>

      {yTicks.map((tick) => (
        <g key={`y-${tick}`}>
          <line
            x1={MARGIN.left}
            x2={WIDTH - MARGIN.right}
            y1={mapY(tick)}
            y2={mapY(tick)}
            stroke="rgba(235,240,230,0.1)"
            strokeWidth="1"
          />
          <text
            x={MARGIN.left - 9}
            y={mapY(tick) + 4}
            textAnchor="end"
            className="plot-tick"
          >
            {tick}
          </text>
        </g>
      ))}
      {xTicks.map((tick) => (
        <g key={`x-${tick}`}>
          <line
            x1={mapX(tick)}
            x2={mapX(tick)}
            y1={MARGIN.top}
            y2={HEIGHT - MARGIN.bottom}
            stroke="rgba(235,240,230,0.055)"
            strokeWidth="1"
          />
          <text
            x={mapX(tick)}
            y={HEIGHT - 15}
            textAnchor="middle"
            className="plot-tick"
          >
            {tick}
          </text>
        </g>
      ))}
      <line
        x1={MARGIN.left}
        x2={WIDTH - MARGIN.right}
        y1={HEIGHT - MARGIN.bottom}
        y2={HEIGHT - MARGIN.bottom}
        stroke="rgba(235,240,230,0.42)"
        strokeWidth="1.5"
      />
      <line
        x1={MARGIN.left}
        x2={MARGIN.left}
        y1={MARGIN.top}
        y2={HEIGHT - MARGIN.bottom}
        stroke="rgba(235,240,230,0.42)"
        strokeWidth="1.5"
      />

      <line
        x1={mapX(initialStart.x)}
        y1={mapY(initialStart.y)}
        x2={mapX(initialEnd.x)}
        y2={mapY(initialEnd.y)}
        stroke="rgba(235,240,230,0.28)"
        strokeWidth="1.8"
        strokeDasharray="7 7"
      />

      {EXACT_LINE_POINTS.map((point) => {
        const predicted = params.w * point.x + params.b;
        return (
          <g key={point.x}>
            <line
              x1={mapX(point.x)}
              y1={mapY(point.y)}
              x2={mapX(point.x)}
              y2={mapY(predicted)}
              stroke="#ff7651"
              strokeWidth="2"
              strokeDasharray="3 4"
              opacity="0.65"
            />
            <circle
              cx={mapX(point.x)}
              cy={mapY(predicted)}
              r="3.2"
              fill="#ff7651"
              opacity="0.85"
            />
          </g>
        );
      })}

      <line
        x1={mapX(lineStart.x)}
        y1={mapY(lineStart.y)}
        x2={mapX(lineEnd.x)}
        y2={mapY(lineEnd.y)}
        stroke="url(#plot-line-glow)"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {EXACT_LINE_POINTS.map((point) => (
        <g key={`p-${point.x}`}>
          <circle
            cx={mapX(point.x)}
            cy={mapY(point.y)}
            r="8"
            fill="#ff5a2f"
            opacity="0.18"
          />
          <circle
            cx={mapX(point.x)}
            cy={mapY(point.y)}
            r="5.2"
            fill="#fff4e6"
            stroke="#ff5a2f"
            strokeWidth="2.8"
          />
        </g>
      ))}

      <text x={WIDTH - 12} y={HEIGHT - 4} textAnchor="end" className="plot-axis-label">
        x
      </text>
      <text x="10" y="14" className="plot-axis-label">
        y
      </text>
    </svg>
  );
}

function LossChart({ history }: { history: number[] }) {
  const width = 254;
  const height = 82;
  const paddingX = 8;
  const paddingY = 9;
  const baseline = Math.max(history[0] ?? 1, 1e-9);
  const points = history.map((value, index) => {
    const x =
      history.length === 1
        ? paddingX
        : paddingX + (index / (history.length - 1)) * (width - paddingX * 2);
    const normalized = Math.sqrt(Math.max(0, Math.min(1, value / baseline)));
    const y = paddingY + normalized * (height - paddingY * 2);
    return { x, y };
  });
  const line = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(' ');
  const area =
    points.length > 0
      ? `${line} L${points[points.length - 1].x.toFixed(1)} ${height - paddingY} L${points[0].x.toFixed(1)} ${height - paddingY} Z`
      : '';
  const last = points[points.length - 1];

  return (
    <svg
      className="loss-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`История ошибки: начальная ${formatNumber(baseline, 2)}, текущая ${formatNumber(history[history.length - 1] ?? 0, 3)}`}
    >
      <defs>
        <linearGradient id="loss-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff6b3d" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ff6b3d" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((fraction) => (
        <line
          key={fraction}
          x1={paddingX}
          x2={width - paddingX}
          y1={paddingY + fraction * (height - paddingY * 2)}
          y2={paddingY + fraction * (height - paddingY * 2)}
          stroke="rgba(235,240,230,0.08)"
          strokeWidth="1"
        />
      ))}
      {area && <path d={area} fill="url(#loss-area)" />}
      {line && (
        <path
          d={line}
          fill="none"
          stroke="#ff8a62"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {last && (
        <>
          <circle cx={last.x} cy={last.y} r="6" fill="#ff8a62" opacity="0.22" />
          <circle cx={last.x} cy={last.y} r="3" fill="#ffe7ca" stroke="#ff5a2f" strokeWidth="1.8" />
        </>
      )}
    </svg>
  );
}
