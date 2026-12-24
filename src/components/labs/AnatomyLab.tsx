import { useState } from 'react';
import { ANATOMY_STEPS } from '../../content/agent';
import { VizPanel } from '../ui/VizPanel';

const LAST_STEP = ANATOMY_STEPS.length - 1;

export default function AnatomyLab() {
  const [stepIndex, setStepIndex] = useState(0);
  const step = ANATOMY_STEPS[stepIndex];

  return (
    <VizPanel
      label="Путешествие одного запроса"
      badge="8 ОСТАНОВОК · 3 ЗОНЫ"
      tone="violet"
    >
      <div className="anatomy-rail-wrap">
        <div
          className="anatomy-rail"
          role="group"
          aria-label="Этапы путешествия запроса"
        >
          {ANATOMY_STEPS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className="anatomy-stop"
              data-zone={item.zone}
              aria-label={`Шаг ${index + 1}: ${item.tab}`}
              aria-pressed={stepIndex === index}
              onClick={() => setStepIndex(index)}
            >
              <span className="anatomy-stop-number">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="anatomy-stop-name">{item.tab}</span>
              <span className="anatomy-stop-dot" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div className="anatomy-zones-legend" aria-hidden="true">
        <span data-zone="harness">Харнес</span>
        <span data-zone="inference">Инференс</span>
        <span data-zone="environment">Среда</span>
      </div>

      <article className="anatomy-card" data-zone={step.zone}>
        <div className="anatomy-card-head">
          <span className={`zone-pill zone-pill--${step.zone}`}>
            {step.zoneLabel}
          </span>
          <span className="micro-label">
            Остановка {stepIndex + 1} из {ANATOMY_STEPS.length}
          </span>
          {step.metric && <span className="anatomy-metric">{step.metric}</span>}
        </div>
        <h3>{step.title}</h3>
        <p className="anatomy-detail">{step.detail}</p>
        <pre className="anatomy-snippet">
          <code>{step.snippet}</code>
        </pre>
      </article>

      <div className="viz-nav anatomy-nav">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={stepIndex === 0}
          onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
        >
          <span aria-hidden="true">←</span> Предыдущий шаг
        </button>
        <span className="anatomy-nav-hint">
          один запрос = несколько вызовов модели
        </span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={stepIndex === LAST_STEP}
          onClick={() => setStepIndex((index) => Math.min(LAST_STEP, index + 1))}
        >
          Следующий шаг <span aria-hidden="true">→</span>
        </button>
      </div>
    </VizPanel>
  );
}

