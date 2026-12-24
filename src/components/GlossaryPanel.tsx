import { useMemo, useState } from 'react';
import {
  GLOSSARY,
  SOURCES,
  getSceneById,
  type SceneId,
} from '../content/scenes';
import { Modal } from './Modal';

type TabId = 'terms' | 'sources';

interface GlossaryPanelProps {
  onClose: () => void;
  onNavigate: (id: SceneId) => void;
  initialTab?: TabId;
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase('ru-RU').replaceAll('ё', 'е');
}

export function GlossaryPanel({
  onClose,
  onNavigate,
  initialTab = 'terms',
}: GlossaryPanelProps) {
  const [tab, setTab] = useState<TabId>(initialTab);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const needle = normalize(query);
    if (!needle) return GLOSSARY;
    return GLOSSARY.filter((entry) => {
      const haystack = [entry.term, ...(entry.keywords ?? [])].map(normalize);
      return haystack.some((item) => item.includes(needle));
    });
  }, [query]);

  return (
    <Modal labelledBy="glossary-title" onClose={onClose} className="glossary-modal">
      <header className="modal-head glossary-head">
        <div>
          <p className="eyebrow eyebrow--dark">Быстрая справка</p>
          <h2 id="glossary-title">Шпаргалка</h2>
          <p className="modal-lead">
            Термины — простыми словами. Если забыли слово по пути, просто
            откройте этот словарь.
          </p>
        </div>
        <button
          type="button"
          className="modal-close"
          aria-label="Закрыть шпаргалку"
          data-autofocus
          onClick={onClose}
        >
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            <path
              d="M4 4l12 12M16 4L4 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </header>

      <div className="tabs" role="tablist" aria-label="Разделы шпаргалки">
        <button
          type="button"
          role="tab"
          id="glossary-tab-terms"
          aria-selected={tab === 'terms'}
          aria-controls="glossary-panel"
          className="tab"
          onClick={() => setTab('terms')}
        >
          Термины <span className="tab-count">{GLOSSARY.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          id="glossary-tab-sources"
          aria-selected={tab === 'sources'}
          aria-controls="glossary-panel"
          className="tab"
          onClick={() => setTab('sources')}
        >
          Источники <span className="tab-count">{SOURCES.length}</span>
        </button>
      </div>

      {tab === 'terms' ? (
        <div
          className="glossary-panel"
          id="glossary-panel"
          role="tabpanel"
          aria-labelledby="glossary-tab-terms"
        >
          <label className="search-field">
            <span className="sr-only">Поиск по глоссарию</span>
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Например: KV-кэш, харнес, токен…"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                aria-label="Очистить поиск"
                onClick={() => setQuery('')}
              >
                ×
              </button>
            )}
          </label>
          <p className="result-count" role="status">
            {filtered.length === GLOSSARY.length
              ? `${GLOSSARY.length} терминов`
              : `Найдено: ${filtered.length} из ${GLOSSARY.length}`}
          </p>
          {filtered.length > 0 ? (
            <div className="glossary-grid">
              {filtered.map((entry) => {
                const scene = getSceneById(entry.scene);
                return (
                  <article className="glossary-card" key={entry.term}>
                    <div className="glossary-card-head">
                      <h3>{entry.term}</h3>
                      <span className="scene-tag">
                        {scene.number} · {scene.navTitle}
                      </span>
                    </div>
                    <p>{entry.definition}</p>
                    <button
                      type="button"
                      className="text-link"
                      aria-label={`К сцене: ${scene.navTitle}`}
                      onClick={() => onNavigate(entry.scene)}
                    >
                      К сцене <span aria-hidden="true">→</span>
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <strong>Такого термина пока нет.</strong>
              <p>
                Попробуйте «кэш», «внимание» или «контекст». Поиск идёт по
                названию термина и его синонимам.
              </p>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setQuery('')}
              >
                Сбросить поиск
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          className="glossary-panel sources-panel"
          id="glossary-panel"
          role="tabpanel"
          aria-labelledby="glossary-tab-sources"
        >
          <p className="result-count">
            Первоисточники и документация. Ссылки открываются в новой вкладке.
          </p>
          <ol className="sources-list">
            {SOURCES.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                  <span aria-hidden="true">↗</span>
                </a>
                <p className="source-meta">
                  {source.publisher} · {source.year}
                </p>
                <p>{source.note}</p>
              </li>
            ))}
          </ol>
          <p className="sources-disclaimer">
            Сайт объясняет общие принципы. Точные архитектуры современных GPT и
            Claude не опубликованы; числа у открытых моделей взяты из их технических
            отчётов. Учебные коэффициенты интерактивов явно помечены.
          </p>
        </div>
      )}
    </Modal>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <circle
        cx="8.5"
        cy="8.5"
        r="5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M13 13l4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
