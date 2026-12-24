import { useState } from 'react';
import { formatNumber } from '../../lib/format';
import { VizPanel } from '../ui/VizPanel';

const PROMPT_TOKENS = ['The', '␣capital', '␣of', '␣France', '␣is'] as const;
const GENERATED_TOKENS = [
  '␣Paris',
  ',',
  '␣the',
  '␣city',
  '␣of',
  '␣lights',
  '.',
] as const;

function pluralTicks(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'токен';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'токена';
  return 'токенов';
}

export default function InferenceLab() {
  const [prefilled, setPrefilled] = useState(false);
  const [generated, setGenerated] = useState(0);

  const finished = generated >= GENERATED_TOKENS.length;
  const phase: 'idle' | 'prefill-done' | 'decoding' | 'finished' = !prefilled
    ? 'idle'
    : generated === 0
      ? 'prefill-done'
      : finished
        ? 'finished'
        : 'decoding';

  const statusText =
    phase === 'idle'
      ? 'Ожидание prefill: промпт ещё не обработан.'
      : phase === 'prefill-done'
        ? 'Prefill завершён: 5 токенов промпта обработаны параллельно.'
        : phase === 'finished'
          ? `Готово: prefill один раз + ${GENERATED_TOKENS.length} последовательных шагов decode.`
          : `Decode: сгенерировано ${generated} ${pluralTicks(generated)} — по одному прямому проходу на токен.`;

  function reset() {
    setPrefilled(false);
    setGenerated(0);
  }

  return (
    <VizPanel
      label="Консоль инференса"
      badge="ЛОГИКА ЭТАПОВ · НЕ ТАЙМИНГИ"
      tone="lime"
    >
      <div className="inference-topline">
        <output
          className="inference-status"
          aria-label="Состояние инференса"
          data-phase={phase}
        >
          {statusText}
        </output>
        <span className="inference-step-badge">
          {prefilled ? (generated > 0 ? `decode · шаг ${generated}` : 'prefill') : 'ожидание'}
        </span>
      </div>

      <div className="inference-sequence">
        <div className="inference-sequence-head">
          <span className="micro-label">Вход · промпт</span>
          <span className="micro-label">Ответ · генерируется по одному токену</span>
        </div>
        <div className="inference-token-row">
          {PROMPT_TOKENS.map((token, index) => (
            <span
              key={`${token}-${index}`}
              className="inference-token inference-token--prompt"
              data-processed={prefilled ? 'true' : undefined}
            >
              {token}
            </span>
          ))}
          <span className="inference-divider" aria-hidden="true">
            →
          </span>
          {GENERATED_TOKENS.map((token, index) => {
            const isReady = index < generated;
            const isNext = index === generated && prefilled && !finished;
            return (
              <span
                key={`${token}-${index}`}
                className="inference-token inference-token--generated"
                data-ready={isReady ? 'true' : undefined}
                data-next={isNext ? 'true' : undefined}
              >
                {isReady ? token : isNext ? '?' : '·'}
              </span>
            );
          })}
        </div>
        <p className="inference-sequence-caption">
          {prefilled
            ? generated === 0
              ? 'KV-кэш заполнен для промпта. Теперь каждый новый токен — отдельный проход.'
              : 'Каждый новый токен дописывается в KV-кэш и становится входом для следующего шага.'
            : 'Промпт подан целиком. Модель обработает все его токены за один prefill-проход.'}
        </p>
      </div>

      <div className="inference-phases">
        <article
          className="inference-phase"
          data-state={
            prefilled ? (generated === 0 ? 'active' : 'done') : 'pending'
          }
        >
          <div className="phase-head">
            <span className="phase-number">01</span>
            <div>
              <span className="micro-label">один проход по промпту</span>
              <h3>Prefill</h3>
            </div>
            <span className="phase-state">
              {prefilled && generated === 0
                ? 'сейчас'
                : prefilled
                  ? 'готово'
                  : 'ждёт'}
            </span>
          </div>
          <p>
            Все 5 токенов промпта обрабатываются <strong>параллельно</strong>.
            Считаются запросы, ключи и значения для каждого слоя; заполняется
            KV-кэш.
          </p>
          <div className="phase-mini-bars" aria-hidden="true">
            {PROMPT_TOKENS.map((_, index) => (
              <span
                key={index}
                data-processed={prefilled ? 'true' : undefined}
                style={{ transitionDelay: `${index * 60}ms` }}
              />
            ))}
          </div>
          <div className="phase-foot">
            <span className="phase-tag">compute-bound</span>
            <span>определяет TTFT</span>
          </div>
        </article>

        <article
          className="inference-phase"
          data-state={
            !prefilled
              ? 'pending'
              : generated === 0
                ? 'ready'
                : finished
                  ? 'done'
                  : 'active'
          }
        >
          <div className="phase-head">
            <span className="phase-number">02</span>
            <div>
              <span className="micro-label">цикл по одному токену</span>
              <h3>Decode</h3>
            </div>
            <span className="phase-state">
              {!prefilled
                ? 'ждёт'
                : generated === 0
                  ? 'следующий'
                  : finished
                    ? 'готово'
                    : 'сейчас'}
            </span>
          </div>
          <p>
            На каждом шаге модель обрабатывает <strong>один</strong> новый токен
            и читает прошлое из KV-кэша. Следующий токен снова становится
            входом.
          </p>
          <div className="phase-mini-ticks" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} data-ready={index < generated ? 'true' : undefined} />
            ))}
            <span className="phase-ellipsis">…</span>
          </div>
          <div className="phase-foot">
            <span className="phase-tag phase-tag--blue">memory-bandwidth-bound</span>
            <span>определяет скорость между токенами</span>
          </div>
        </article>
      </div>

      <div className="inference-readouts">
        <div className="inference-readout">
          <span className="micro-label">TTFT</span>
          <strong>prefill + очередь</strong>
          <small>время до первого токена</small>
        </div>
        <div className="inference-readout">
          <span className="micro-label">Сгенерировано токенов</span>
          <output
            className="inference-generated"
            aria-label="Сгенерировано токенов"
            data-value={generated}
          >
            {formatNumber(generated, 0)}
          </output>
          <small>из {GENERATED_TOKENS.length} в этом примере</small>
        </div>
        <div className="inference-readout">
          <span className="micro-label">Прямых проходов модели</span>
          <strong>{prefilled ? formatNumber(1 + generated, 0) : '0'}</strong>
          <small>1 prefill + N decode</small>
        </div>
      </div>

      <div className="inference-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setPrefilled(true)}
          disabled={prefilled}
        >
          Выполнить prefill
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() =>
            setGenerated((value) => Math.min(GENERATED_TOKENS.length, value + 1))
          }
          disabled={!prefilled || finished}
        >
          Сгенерировать токен <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
          Сбросить
        </button>
      </div>
    </VizPanel>
  );
}

