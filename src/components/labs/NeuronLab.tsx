import { useState } from 'react';
import { activate, weightedSum, type ActivationName } from '../../lib/neuron';
import { formatNumber, formatSigned } from '../../lib/format';
import { RangeControl } from '../ui/RangeControl';
import { VizPanel } from '../ui/VizPanel';

type NeuralActivation = Exclude<ActivationName, 'linear'>;

const ACTIVATIONS: { id: NeuralActivation; label: string }[] = [
  { id: 'relu', label: 'ReLU' },
  { id: 'sigmoid', label: 'Сигмоида' },
  { id: 'tanh', label: 'tanh' },
];

function activationLabel(id: NeuralActivation): string {
  return ACTIVATIONS.find((item) => item.id === id)?.label ?? id;
}

export default function NeuronLab() {
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(0.5);
  const [w1, setW1] = useState(1.2);
  const [w2, setW2] = useState(-0.8);
  const [bias, setBias] = useState(0.3);
  const [activation, setActivation] = useState<NeuralActivation>('sigmoid');

  const z = weightedSum([x1, x2], [w1, w2], bias);
  const output = activate(z, activation);

  return (
    <VizPanel
      label="Нейрон в реальном времени"
      badge="УЧЕБНАЯ МОДЕЛЬ"
      tone="orange"
      actions={
        <span className="live-pill">
          <span className="live-dot" aria-hidden="true" />
          live
        </span>
      }
    >
      <div className="neuron-layout">
        <div className="neuron-diagram-wrap">
          <NeuronDiagram
            x1={x1}
            x2={x2}
            w1={w1}
            w2={w2}
            bias={bias}
            z={z}
            output={output}
            activation={activation}
          />
        </div>

        <div className="neuron-workspace">
          <div className="neuron-controls">
            <RangeControl
              label="вход x₁"
              value={x1}
              min={-2}
              max={2}
              step={0.1}
              onChange={setX1}
              tone="orange"
            />
            <RangeControl
              label="вход x₂"
              value={x2}
              min={-2}
              max={2}
              step={0.1}
              onChange={setX2}
              tone="orange"
            />
            <RangeControl
              label="вес w₁"
              value={w1}
              min={-2}
              max={2}
              step={0.1}
              onChange={setW1}
              display={formatSigned(w1, 2)}
              tone="lime"
            />
            <RangeControl
              label="вес w₂"
              value={w2}
              min={-2}
              max={2}
              step={0.1}
              onChange={setW2}
              display={formatSigned(w2, 2)}
              tone="lime"
            />
            <RangeControl
              label="смещение b"
              value={bias}
              min={-2}
              max={2}
              step={0.1}
              onChange={setBias}
              display={formatSigned(bias, 2)}
              tone="lime"
            />
          </div>

          <div className="neuron-side">
            <div className="activation-switch" role="group" aria-label="Функция активации">
              {ACTIVATIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="segment-button"
                  aria-pressed={activation === item.id}
                  onClick={() => setActivation(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="neuron-equation-card" aria-label="Вычисления нейрона">
              <div className="neuron-eq-line">
                <span className="eq-name">z</span>
                <span className="eq-op">=</span>
                <span className="eq-terms">
                  {formatSigned(w1, 2)}·{formatNumber(x1, 1)}
                  <span className="eq-sep"> + </span>
                  ({formatSigned(w2, 2)})·{formatNumber(x2, 1)}
                  <span className="eq-sep"> + </span>
                  ({formatSigned(bias, 2)})
                </span>
                <span className="eq-op">=</span>
                <output
                  className="eq-result"
                  aria-label="Взвешенная сумма z"
                  data-value={z.toFixed(4)}
                >
                  {formatSigned(z, 2)}
                </output>
              </div>
              <div className="neuron-eq-line neuron-eq-line--last">
                <span className="eq-name">a</span>
                <span className="eq-op">=</span>
                <span className="eq-terms">
                  {activationLabel(activation)}
                  <span className="eq-paren">({formatNumber(z, 2)})</span>
                </span>
                <span className="eq-op">=</span>
                <output
                  className="eq-result eq-result--big"
                  aria-label="Выход нейрона"
                  data-value={output.toFixed(4)}
                >
                  {formatNumber(output, 2)}
                </output>
              </div>
            </div>

            <div className="activation-plot-card">
              <div className="activation-plot-head">
                <span className="micro-label">График активации</span>
                <span className="plot-legend">
                  <span className="plot-legend-dot" aria-hidden="true" />
                  точка при z = {formatNumber(z, 2)}
                </span>
              </div>
              <ActivationPlot z={z} activation={activation} />
            </div>
          </div>
        </div>
      </div>
    </VizPanel>
  );
}

interface NeuronDiagramProps {
  x1: number;
  x2: number;
  w1: number;
  w2: number;
  bias: number;
  z: number;
  output: number;
  activation: NeuralActivation;
}

function NeuronDiagram({
  x1,
  x2,
  w1,
  w2,
  bias,
  z,
  output,
  activation,
}: NeuronDiagramProps) {
  const edge1 = w1 >= 0 ? '#d8ff63' : '#5cd7ff';
  const edge2 = w2 >= 0 ? '#d8ff63' : '#5cd7ff';
  const width1 = 2.2 + Math.min(5, Math.abs(w1) * 2.3);
  const width2 = 2.2 + Math.min(5, Math.abs(w2) * 2.3);

  return (
    <svg
      className="neuron-diagram"
      viewBox="0 0 620 232"
      role="img"
      aria-label={`Схема нейрона: взвешенная сумма ${formatNumber(z, 2)}, выход ${formatNumber(output, 2)}`}
    >
      <defs>
        <marker
          id="neuron-arrow"
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="4"
          orient="auto"
        >
          <path d="M0 0L8 4L0 8Z" fill="#eef1e9" />
        </marker>
        <radialGradient id="neuron-output-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d8ff63" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#d8ff63" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="536" cy="106" r="86" fill="url(#neuron-output-glow)" />

      {/* Входы */}
      <g className="diagram-node">
        <circle cx="56" cy="64" r="28" />
        <text x="56" y="62" textAnchor="middle" className="diagram-node-main">
          x₁
        </text>
        <text x="56" y="79" textAnchor="middle" className="diagram-node-value">
          {formatNumber(x1, 1)}
        </text>
      </g>
      <g className="diagram-node">
        <circle cx="56" cy="150" r="28" />
        <text x="56" y="148" textAnchor="middle" className="diagram-node-main">
          x₂
        </text>
        <text x="56" y="165" textAnchor="middle" className="diagram-node-value">
          {formatNumber(x2, 1)}
        </text>
      </g>

      {/* Взвешенные связи */}
      <line
        x1="86"
        y1="69"
        x2="251"
        y2="95"
        stroke={edge1}
        strokeWidth={width1}
        strokeDasharray={w1 < 0 ? '9 7' : undefined}
        strokeLinecap="round"
        opacity="0.92"
      />
      <line
        x1="86"
        y1="145"
        x2="251"
        y2="119"
        stroke={edge2}
        strokeWidth={width2}
        strokeDasharray={w2 < 0 ? '9 7' : undefined}
        strokeLinecap="round"
        opacity="0.92"
      />
      <line
        x1="86"
        y1="69"
        x2="251"
        y2="95"
        className="diagram-pulse"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeDasharray="3 15"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Подписи весов */}
      <g className="diagram-weight">
        <rect x="96" y="27" width="116" height="25" rx="8" />
        <text x="154" y="44" textAnchor="middle">
          w₁ = {formatSigned(w1, 2)}
        </text>
      </g>
      <g className="diagram-weight">
        <rect x="96" y="164" width="116" height="25" rx="8" />
        <text x="154" y="181" textAnchor="middle">
          w₂ = {formatSigned(w2, 2)}
        </text>
      </g>

      {/* Смещение */}
      <line
        x1="292"
        y1="190"
        x2="292"
        y2="157"
        stroke="#ff8a62"
        strokeWidth="2.4"
        strokeDasharray="5 5"
        strokeLinecap="round"
      />
      <g className="diagram-bias">
        <circle cx="292" cy="208" r="17" />
        <text x="292" y="213" textAnchor="middle">
          b
        </text>
      </g>
      <text x="316" y="213" className="diagram-bias-value">
        {formatSigned(bias, 2)}
      </text>

      {/* Сумматор */}
      <g className="diagram-sum">
        <circle cx="292" cy="106" r="43" />
        <text x="292" y="102" textAnchor="middle" className="diagram-sum-symbol">
          Σ
        </text>
        <text x="292" y="130" textAnchor="middle" className="diagram-sum-value">
          z = {formatSigned(z, 2)}
        </text>
      </g>

      {/* Выход */}
      <line
        x1="337"
        y1="106"
        x2="480"
        y2="106"
        stroke="#eef1e9"
        strokeWidth="3"
        strokeLinecap="round"
        markerEnd="url(#neuron-arrow)"
      />
      <text x="410" y="92" textAnchor="middle" className="diagram-fn-label">
        f(z)
      </text>
      <g className="diagram-output">
        <circle cx="536" cy="106" r="48" />
        <text x="536" y="94" textAnchor="middle" className="diagram-node-value">
          выход
        </text>
        <text x="536" y="124" textAnchor="middle" className="diagram-output-value">
          {formatNumber(output, 2)}
        </text>
      </g>
      <text x="536" y="177" textAnchor="middle" className="diagram-fn-label">
        {activationLabel(activation)}
      </text>
    </svg>
  );
}

function ActivationPlot({
  z,
  activation,
}: {
  z: number;
  activation: NeuralActivation;
}) {
  const width = 360;
  const height = 132;
  const padX = 24;
  const padY = 16;
  const domain = Math.max(4, Math.ceil(Math.abs(z)) + 0.5);
  const yMin = activation === 'relu' || activation === 'sigmoid' ? -0.12 : -domain;
  const yMax = activation === 'tanh' || activation === 'sigmoid' ? 1.12 : domain;
  const mapX = (value: number) =>
    padX + ((value + domain) / (2 * domain)) * (width - padX * 2);
  const mapY = (value: number) =>
    height - padY - ((value - yMin) / (yMax - yMin)) * (height - padY * 2);

  const samples = Array.from({ length: 81 }, (_, index) => {
    const value = -domain + (index / 80) * domain * 2;
    return { x: mapX(value), y: mapY(activate(value, activation)) };
  });
  const path = samples
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(' ');
  const zeroX = mapX(0);
  const zeroY = mapY(0);
  const pointX = mapX(Math.max(-domain, Math.min(domain, z)));
  const pointY = mapY(activate(z, activation));

  return (
    <svg
      className="activation-plot"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`График ${activationLabel(activation)}; текущая точка: вход ${formatNumber(z, 2)}, выход ${formatNumber(activate(z, activation), 2)}`}
    >
      {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
        <line
          key={fraction}
          x1={padX}
          x2={width - padX}
          y1={padY + fraction * (height - padY * 2)}
          y2={padY + fraction * (height - padY * 2)}
          stroke="rgba(233,239,230,0.09)"
          strokeWidth="1"
        />
      ))}
      {zeroY > padY && zeroY < height - padY && (
        <line
          x1={padX}
          x2={width - padX}
          y1={zeroY}
          y2={zeroY}
          stroke="rgba(233,239,230,0.3)"
          strokeWidth="1"
        />
      )}
      {zeroX > padX && zeroX < width - padX && (
        <line
          x1={zeroX}
          x2={zeroX}
          y1={padY}
          y2={height - padY}
          stroke="rgba(233,239,230,0.22)"
          strokeWidth="1"
        />
      )}
      <path
        d={path}
        fill="none"
        stroke="#d8ff63"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1={pointX}
        x2={pointX}
        y1={pointY}
        y2={height - padY}
        stroke="#ff7651"
        strokeWidth="1.2"
        strokeDasharray="3 4"
        opacity="0.75"
      />
      <circle cx={pointX} cy={pointY} r="8" fill="#ff5a2f" opacity="0.22" />
      <circle
        cx={pointX}
        cy={pointY}
        r="4"
        fill="#fff5e9"
        stroke="#ff5a2f"
        strokeWidth="2.5"
      />
      <text x={width - padX} y={height - 3} textAnchor="end" className="plot-axis-label">
        z
      </text>
      <text x="5" y={padY + 8} className="plot-axis-label">
        f(z)
      </text>
    </svg>
  );
}
