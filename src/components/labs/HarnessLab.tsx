import { useEffect, useMemo, useState } from 'react';
import {
  AGENT_STEPS,
  type ContextKind,
} from '../../content/agent';
import { formatNumber } from '../../lib/format';
import { VizPanel } from '../ui/VizPanel';

const KIND_LABEL: Record<ContextKind, string> = {
  system: 'система',
  tool: 'схема',
  user: 'задача',
  assistant: 'модель',
  result: 'среда',
};

const LAST_STEP = AGENT_STEPS.length - 1;
const PLAY_INTERVAL = 1350;

export default function HarnessLab() {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);

  const step = AGENT_STEPS[current];
  const contextItems = useMemo(
    () =>
      AGENT_STEPS.slice(0, current + 1).flatMap((agentStep, stepIndex) =>
        agentStep.adds.map((addition, additionIndex) => ({
          ...addition,
          key: `${stepIndex}-${additionIndex}`,
        })),
      ),
    [current],
  );
  const contextTokens = contextItems.reduce((sum, item) => sum + item.tokens, 0);

  useEffect(() => {
    if (!playing) return undefined;
    if (current >= LAST_STEP) {
      setPlaying(false);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setCurrent((value) => Math.min(LAST_STEP, value + 1));
    }, PLAY_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [current, playing]);

  function togglePlaying() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (current >= LAST_STEP) setCurrent(0);
    setPlaying(true);
  }

  function reset() {
    setPlaying(false);
    setCurrent(0);
  }

  return (
    <VizPanel
      label="Агентный цикл"
      badge="УЧЕБНЫЙ СЦЕНАРИЙ · 6 ШАГОВ"
      tone="violet"
    >
      <div className="agent-topline">
        <div className="agent-step-counter">
          <span className="micro-label">Шаг агента</span>
          <output
            className="agent-step-output"
            aria-label="Шаг агента"
            data-value={current + 1}
          >
            {current + 1} / {AGENT_STEPS.length}
          </output>
        </div>
        <div className="agent-progress-dots" aria-hidden="true">
          {AGENT_STEPS.map((item, index) => (
            <span
              key={item.id}
              data-done={index <= current ? 'true' : undefined}
              data-actor={item.actor}
            />
          ))}
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={togglePlaying}
        >
          {playing
            ? 'Пауза'
            : current >= LAST_STEP
              ? 'Запустить снова'
              : 'Запустить цикл'}
        </button>
      </div>

      <div className="agent-step-head">
        <span className="agent-actor" data-actor={step.actor}>
          {step.actorLabel}
        </span>
        <h3>{step.title}</h3>
        <p>{step.summary}</p>
      </div>

      <div className="agent-stage">
        <section className="agent-context-card" aria-label="Контекст модели после шага">
          <div className="agent-card-head">
            <span className="micro-label">Контекст · что видит модель</span>
            <span className="agent-token-total">
              {formatNumber(contextTokens, 0)} токенов
            </span>
          </div>
          <ul className="agent-context-list">
            {contextItems.map((item) => (
              <li key={item.key} data-kind={item.kind}>
                <span className="agent-context-kind">{KIND_LABEL[item.kind]}</span>
                <span className="agent-context-label">{item.label}</span>
                <span className="agent-context-tokens">
                  {formatNumber(item.tokens, 0)}
                </span>
              </li>
            ))}
          </ul>
          <div className="agent-context-foot">
            <span className="live-dot" aria-hidden="true" />
            после шага {current + 1} · {contextItems.length} сообщений
          </div>
        </section>

        <div className="agent-side">
          <section
            className="agent-model-card"
            data-active={step.actor === 'model' ? 'true' : undefined}
            aria-label="Действие модели"
          >
            <div className="agent-card-head">
              <span className="micro-label">Модель · инференс</span>
              <span className="agent-card-state">
                {step.actor === 'model' ? 'вызвана' : 'не вызвана'}
              </span>
            </div>

            {step.model.kind === 'idle' && (
              <div className="agent-idle">
                <span className="agent-idle-icon" aria-hidden="true">
                  ◌
                </span>
                <div>
                  <strong>В этом шаге модель не вызывается.</strong>
                  <p>
                    {step.actor === 'harness'
                      ? 'Харнес готовит данные или исполняет инструмент в среде.'
                      : 'Ожидается следующий шаг цикла.'}
                  </p>
                </div>
              </div>
            )}

            {step.model.kind === 'tool' && (
              <div className="agent-model-action">
                <p className="agent-thought">«{step.model.thought}»</p>
                <div className="tool-call">
                  <div className="tool-call-head">
                    <span className="tool-call-tag">tool_call</span>
                    <strong>{step.model.tool}</strong>
                  </div>
                  <pre>
                    <code>{step.model.args}</code>
                  </pre>
                </div>
                <p className="agent-hint">
                  Это предложение, а не выполнение. Харнес проверит права и
                  запустит инструмент.
                </p>
              </div>
            )}

            {step.model.kind === 'final' && (
              <div className="agent-final">
                <span className="agent-final-label">assistant</span>
                <p>{step.model.text}</p>
              </div>
            )}
          </section>

          <section
            className="agent-harness-card"
            data-active={step.actor === 'harness' ? 'true' : undefined}
            aria-label="Действие харнеса и среды"
          >
            <div className="agent-card-head">
              <span className="micro-label">Харнес и среда</span>
              <span className="agent-card-state">{step.harness.kind}</span>
            </div>
            <div className="harness-title">{step.harness.title}</div>
            <pre className="harness-terminal">
              <code>{step.harness.lines.join('\n')}</code>
            </pre>
          </section>
        </div>
      </div>

      <div className="agent-controls">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={reset}
        >
          Сначала
        </button>
        <span className="agent-cycle-hint">
          модель предлагает <span aria-hidden="true">→</span> харнес исполняет{' '}
          <span aria-hidden="true">→</span> результат в контекст
        </span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={current >= LAST_STEP}
          onClick={() => setCurrent((value) => Math.min(LAST_STEP, value + 1))}
        >
          Следующий шаг <span aria-hidden="true">→</span>
        </button>
      </div>
    </VizPanel>
  );
}

