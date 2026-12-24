import { useEffect, useMemo, useState } from 'react';
import {
  sampleIndex,
  softenedDistribution,
} from '../../lib/sampling';
import { formatNumber, formatPercent } from '../../lib/format';
import { RangeControl } from '../ui/RangeControl';
import { VizPanel } from '../ui/VizPanel';

const PROMPT = 'The capital of France is';

const CANDIDATES = [
  { label: 'Paris', token: ' Paris', logit: 8.0 },
  { label: 'London', token: ' London', logit: 6.3 },
  { label: 'Rome', token: ' Rome', logit: 5.4 },
  { label: 'Berlin', token: ' Berlin', logit: 4.8 },
  { label: 'Madrid', token: ' Madrid', logit: 4.1 },
  { label: 'Amsterdam', token: ' Amsterdam', logit: 3.4 },
] as const;

export default function SamplerLab() {
  const [temperature, setTemperature] = useState(1);
  const [topK, setTopK] = useState(5);
  const [topP, setTopP] = useState(0.9);
  const [samples, setSamples] = useState<number[]>([]);

  const probabilities = useMemo(
    () =>
      softenedDistribution(
        CANDIDATES.map((candidate) => candidate.logit),
        { temperature, topK, topP },
      ),
    [temperature, topK, topP],
  );

  useEffect(() => {
    setSamples([]);
  }, [temperature, topK, topP]);

  const activeCount = probabilities.filter((value) => value > 1e-8).length;
  const lastIndex = samples.length > 0 ? samples[samples.length - 1] : null;
  const lastCandidate = lastIndex === null ? null : CANDIDATES[lastIndex];

  function handleSample() {
    const index = sampleIndex(probabilities);
    if (index < 0) return;
    setSamples((previous) => [...previous, index].slice(-12));
  }

  return (
    <VizPanel
      label="Сэмплер следующего токена"
      badge="ЛОГИТЫ УЧЕБНЫЕ · ТОКЕНЫ O200K_BASE"
      tone="blue"
    >
      <div className="sampler-prompt">
        <span className="micro-label">Промпт</span>
        <code className="sampler-prompt-text">{PROMPT}</code>
        <span className="sampler-caret" aria-hidden="true" />
      </div>

      <div
        className="sampler-bars"
        role="list"
        aria-label="Распределение следующего токена"
      >
        {CANDIDATES.map((candidate, index) => {
          const probability = probabilities[index] ?? 0;
          const isActive = probability > 1e-8;
          return (
            <div
              key={candidate.label}
              className="sampler-row"
              role="listitem"
              data-active={isActive ? 'true' : undefined}
            >
              <span className="sampler-token">
                <span className="sampler-space" aria-hidden="true">
                  ␣
                </span>
                {candidate.label}
              </span>
              <span className="sampler-track" aria-hidden="true">
                <span style={{ width: `${Math.max(0, probability * 100)}%` }} />
              </span>
              <output
                className="sampler-probability"
                aria-label={`Вероятность ${candidate.label}`}
                data-value={probability.toFixed(6)}
              >
                {formatPercent(probability, 1)}
              </output>
            </div>
          );
        })}
      </div>

      <div className="sampler-filter-note">
        <span className="filter-pill">
          прошло фильтр: {activeCount} из {CANDIDATES.length}
        </span>
        <span className="micro-copy">
          вероятности пересчитаны и снова дают в сумме 100%
        </span>
      </div>

      <div className="sampler-controls">
        <RangeControl
          label="Температура T"
          value={temperature}
          min={0.2}
          max={2}
          step={0.1}
          onChange={setTemperature}
          display={formatNumber(temperature, 1)}
          tone="blue"
        />
        <RangeControl
          label="Top-k"
          value={topK}
          min={1}
          max={CANDIDATES.length}
          step={1}
          onChange={setTopK}
          display={`${topK} из ${CANDIDATES.length}`}
          tone="lime"
        />
        <RangeControl
          label="Top-p"
          value={topP}
          min={0.5}
          max={1}
          step={0.05}
          onChange={setTopP}
          display={formatNumber(topP, 2)}
          tone="lime"
        />
      </div>

      <div className="sampler-output">
        <div className="sampler-phrase-wrap">
          <span className="micro-label">Один шаг генерации</span>
          <p className="sampler-phrase">
            <span>{PROMPT}</span>
            <span className="sampler-next-token">
              {lastCandidate ? ` ${lastCandidate.label}` : ' …'}
            </span>
          </p>
        </div>
        <div className="sampler-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleSample}
          >
            Сэмплировать токен
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setSamples([])}
            disabled={samples.length === 0}
          >
            Очистить сэмплы
          </button>
        </div>
      </div>

      <div className="sample-history">
        <span className="micro-label">Один и тот же запрос · независимые запуски</span>
        <ul className="sample-list" aria-label="Ваши сэмплы">
          {samples.map((sampleIndexValue, run) => (
            <li
              key={`${sampleIndexValue}-${run}`}
              className="sample-chip"
              data-last={run === samples.length - 1 ? 'true' : undefined}
            >
              <span aria-hidden="true">␣</span>
              {CANDIDATES[sampleIndexValue].label}
            </li>
          ))}
        </ul>
        {samples.length === 0 && (
          <p className="sample-empty">
            Нажмите «Сэмплировать токен» — так модель выбирает один вариант из
            распределения. Потом он попадёт в контекст, и цикл повторится.
          </p>
        )}
      </div>
    </VizPanel>
  );
}

