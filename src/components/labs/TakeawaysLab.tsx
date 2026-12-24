import { useState } from 'react';
import { VizPanel } from '../ui/VizPanel';

interface TakeawaysLabProps {
  onOpenGlossary?: (tab: 'terms' | 'sources') => void;
  onRestart?: () => void;
}

const MYTHS = [
  {
    myth: 'LLM хранит ответы в базе данных и ищет похожий.',
    fact:
      'Нет. Знания распределены по весам: ответ вычисляется заново. Поиск по документам (RAG) добавляет отдельную систему, но сама модель не ищет в «базе готовых ответов».',
  },
  {
    myth: 'Больше контекста всегда лучше.',
    fact:
      'Нет. Лишний шум повышает стоимость и задержку, а главное — может запутать модель. Важнее релевантность, порядок и свежесть того, что попало в окно.',
  },
  {
    myth: 'Кэш контекста — это память модели о пользователе.',
    fact:
      'Нет. Это переиспользование уже вычисленного префикса. Оно экономит prefill, но не меняет веса и не сохраняет вас как личность между независимыми запросами.',
  },
  {
    myth: 'Агент сам запускает код и получает доступ к компьютеру.',
    fact:
      'Нет. Модель только предлагает вызов инструмента. Запускает его харнес — с правами, песочницей и подтверждениями там, где они настроены.',
  },
] as const;

export default function TakeawaysLab({
  onOpenGlossary,
  onRestart,
}: TakeawaysLabProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <VizPanel
      label="Мифы об LLM"
      badge="ПРОВЕРЬТЕ СЕБЯ"
      tone="orange"
    >
      <div className="myth-intro">
        <span className="micro-label">Четыре мифа, которые стоит отпустить</span>
        <p>Нажмите на утверждение — под ним спрятан разбор.</p>
      </div>

      <div className="myth-list">
        {MYTHS.map((item, index) => {
          const isOpen = openIndex === index;
          const panelId = `myth-panel-${index}`;
          return (
            <article
              key={item.myth}
              className="myth-item"
              data-open={isOpen ? 'true' : undefined}
            >
              <button
                type="button"
                className="myth-toggle"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                <span className="myth-label">
                  Миф {String(index + 1).padStart(2, '0')}
                </span>
                <span className="myth-text">{item.myth}</span>
                <span className="myth-plus" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              <div id={panelId} className="myth-fact" hidden={!isOpen}>
                <span className="myth-fact-label">На самом деле</span>
                <p>{item.fact}</p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="takeaway-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onOpenGlossary?.('terms')}
        >
          Открыть глоссарий
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onOpenGlossary?.('sources')}
        >
          Открыть источники
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onRestart?.()}
        >
          Пройти заново <span aria-hidden="true">↺</span>
        </button>
      </div>
    </VizPanel>
  );
}
