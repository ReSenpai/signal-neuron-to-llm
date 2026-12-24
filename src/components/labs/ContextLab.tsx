import { useMemo, useState } from 'react';
import { summarizeContext } from '../../lib/context';
import { formatNumber } from '../../lib/format';
import { VizPanel } from '../ui/VizPanel';

const ITEMS = [
  {
    id: 'system',
    label: 'Системные инструкции',
    detail: 'Роль, правила, стиль ответа',
    tokens: 1200,
    tone: 'orange',
  },
  {
    id: 'tools',
    label: 'Схемы инструментов',
    detail: 'Имена, аргументы, описания',
    tokens: 1800,
    tone: 'blue',
  },
  {
    id: 'request',
    label: 'Запрос пользователя',
    detail: 'Что нужно сделать',
    tokens: 350,
    tone: 'lime',
  },
  {
    id: 'history',
    label: 'История диалога',
    detail: 'Предыдущие сообщения и правки',
    tokens: 1600,
    tone: 'violet',
  },
  {
    id: 'files',
    label: 'Фрагменты файлов',
    detail: 'Код, README, документация',
    tokens: 4900,
    tone: 'sky',
  },
  {
    id: 'toolResults',
    label: 'Результаты тестов и логов',
    detail: 'Вывод инструментов',
    tokens: 3100,
    tone: 'pink',
  },
  {
    id: 'reserve',
    label: 'Резерв на ответ',
    detail: 'Место для будущих токенов',
    tokens: 2500,
    tone: 'neutral',
  },
] as const;

type ItemId = (typeof ITEMS)[number]['id'];

const WINDOWS = [8000, 32000, 128000] as const;
const DEFAULT_WINDOW = 32000;

function initialEnabled(): Record<ItemId, boolean> {
  return Object.fromEntries(ITEMS.map((item) => [item.id, true])) as Record<
    ItemId,
    boolean
  >;
}

function windowLabel(value: number): string {
  if (value === 8000) return '8K';
  if (value === 32000) return '32K';
  return '128K';
}

export default function ContextLab() {
  const [windowTokens, setWindowTokens] = useState<number>(DEFAULT_WINDOW);
  const [enabled, setEnabled] = useState<Record<ItemId, boolean>>(initialEnabled);

  const activeItems = ITEMS.filter((item) => enabled[item.id]);
  const summary = useMemo(
    () => summarizeContext(activeItems, windowTokens),
    [activeItems, windowTokens],
  );

  const scale = Math.max(windowTokens, summary.used) || 1;
  let cursor = 0;
  const segments = activeItems.map((item) => {
    const start = cursor;
    cursor += item.tokens;
    return {
      ...item,
      start,
      end: cursor,
      width: (item.tokens / scale) * 100,
      crossesLimit: cursor > windowTokens,
    };
  });
  const limitPosition = (windowTokens / scale) * 100;

  function toggle(id: ItemId) {
    setEnabled((previous) => ({ ...previous, [id]: !previous[id] }));
  }

  function reset() {
    setEnabled(initialEnabled());
    setWindowTokens(DEFAULT_WINDOW);
  }

  return (
    <VizPanel
      label="Конструктор контекстного окна"
      badge="УЧЕБНЫЕ ТОКЕНЫ · АГЕНТ"
      tone="violet"
    >
      <div className="context-topbar">
        <div className="context-window-switch" role="group" aria-label="Размер контекстного окна">
          {WINDOWS.map((value) => (
            <button
              key={value}
              type="button"
              className="window-button"
              aria-label={`Окно ${formatNumber(value, 0)} токенов`}
              aria-pressed={windowTokens === value}
              onClick={() => setWindowTokens(value)}
            >
              <strong>{windowLabel(value)}</strong>
              <span>токенов</span>
            </button>
          ))}
        </div>
        <div className="context-total">
          <span className="micro-label">Занято</span>
          <p>
            <output
              className="context-used"
              aria-label="Занято токенов"
              data-value={summary.used}
            >
              {formatNumber(summary.used, 0)}
            </output>
            <span>/ {formatNumber(windowTokens, 0)}</span>
          </p>
        </div>
      </div>

      <div className="context-bar-wrap">
        <div
          className="context-bar"
          role="img"
          aria-label={`Заполнение окна: ${formatNumber(summary.used, 0)} из ${formatNumber(windowTokens, 0)} токенов`}
        >
          {segments.map((segment) => (
            <span
              key={segment.id}
              className="context-segment"
              data-tone={segment.tone}
              data-over={segment.crossesLimit ? 'true' : undefined}
              style={{ width: `${segment.width}%` }}
              title={`${segment.label}: ${formatNumber(segment.tokens, 0)} токенов`}
            />
          ))}
          <span
            className="context-limit-line"
            style={{ left: `${Math.min(100, limitPosition)}%` }}
            aria-hidden="true"
          >
            <em>окно</em>
          </span>
        </div>
        <div className="context-bar-legend">
          <span>
            <i className="legend-swatch" aria-hidden="true" />
            влезает в окно
          </span>
          {summary.overflow > 0 && (
            <span className="context-overflow-legend">
              <i aria-hidden="true" />
              не помещается: {formatNumber(summary.overflow, 0)} токенов
            </span>
          )}
        </div>
      </div>

      <div className="context-layout">
        <div className="context-items-card">
          <div className="side-card-head">
            <span className="micro-label">Что положил харнес в контекст</span>
            <span className="micro-label">токены</span>
          </div>
          <ul className="context-items">
            {ITEMS.map((item) => (
              <li key={item.id}>
                <label className="context-item" data-enabled={enabled[item.id] ? 'true' : undefined}>
                  <input
                    type="checkbox"
                    checked={enabled[item.id]}
                    onChange={() => toggle(item.id)}
                  />
                  <span className="context-check-ui" aria-hidden="true" />
                  <span className="context-item-swatch" data-tone={item.tone} aria-hidden="true" />
                  <span className="context-item-text">
                    <strong>{item.label}</strong>
                    <small>{item.detail}</small>
                  </span>
                  <span className="context-item-tokens">
                    {formatNumber(item.tokens, 0)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <aside className="context-aside">
          <div
            className="context-verdict"
            data-overflow={summary.overflow > 0 ? 'true' : undefined}
          >
            <span className="micro-label">Бюджет токенов</span>
            <div className="context-verdict-number">
              <output
                aria-label={summary.overflow > 0 ? 'Переполнение токенов' : 'Свободно токенов'}
                data-value={summary.overflow > 0 ? summary.overflow : summary.free}
              >
                {formatNumber(summary.overflow > 0 ? summary.overflow : summary.free, 0)}
              </output>
              <span>{summary.overflow > 0 ? 'лишних' : 'свободно'}</span>
            </div>
            <p
              className="context-status"
              role="status"
              aria-label="Статус контекста"
            >
              {summary.overflow > 0
                ? `Не помещается ${formatNumber(summary.overflow, 0)} токенов. Харнесу придётся сократить историю, убрать лишние результаты или разбить задачу.`
                : `Всё помещается. Свободно ${formatNumber(summary.free, 0)} токенов — их можно потратить на ответ или новые наблюдения.`}
            </p>
          </div>
          <div className="context-advice">
            <span className="micro-label">Правило харнеса</span>
            <p>
              Не «запихнуть всё», а оставить то, что помогает следующему шагу:
              цель, актуальные факты, нужные фрагменты и место для ответа.
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={reset}>
            Вернуть пример агента
          </button>
        </aside>
      </div>

      <p className="context-footnote">
        Числа учебные, но правило реальное: ввод, история, инструменты и будущий
        ответ делят одно окно. Модель не «помнит» предыдущие запросы, если харнес
        не положил нужное в текущий контекст.
      </p>
    </VizPanel>
  );
}

