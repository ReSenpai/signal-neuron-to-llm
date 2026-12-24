import { useCallback, useEffect, useRef, useState } from 'react';
import { GlossaryPanel } from './components/GlossaryPanel';
import { Overview } from './components/Overview';
import {
  ACTS,
  SCENES,
  SCENE_COUNT,
  adjacentSceneIndex,
  getAct,
  getSceneIndex,
  parseSceneHash,
  sceneHref,
  type SceneId,
} from './content/scenes';
import { SceneView } from './scenes/SceneView';

type Overlay =
  | { kind: 'overview' }
  | { kind: 'glossary'; tab: 'terms' | 'sources' }
  | null;

type Theme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'signal-theme';

function readInitialTheme(): Theme {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [index, setIndex] = useState(() => parseSceneHash(window.location.hash));
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scene = SCENES[index];
  const act = getAct(scene.act);
  const isFirst = index === 0;
  const isLast = index === SCENE_COUNT - 1;

  const goTo = useCallback((nextIndex: number) => {
    const clamped = Math.min(SCENE_COUNT - 1, Math.max(0, nextIndex));
    const href = sceneHref(SCENES[clamped].id);
    setIndex(clamped);
    setOverlay(null);
    if (window.location.hash !== href) {
      window.history.pushState(null, '', href);
    }
  }, []);

  const goToId = useCallback(
    (id: SceneId) => {
      const target = getSceneIndex(id);
      if (target >= 0) goTo(target);
    },
    [goTo],
  );

  useEffect(() => {
    const syncFromLocation = () => setIndex(parseSceneHash(window.location.hash));
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Приватный режим или запрет хранилища: тема всё равно работает в этой сессии.
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#0b100d' : '#f2eee3');
  }, [theme]);

  useEffect(() => {
    document.title = `${scene.number} / ${SCENE_COUNT} · ${scene.navTitle} — СИГНАЛ`;
    const container = scrollRef.current;
    if (!container) return;
    if (typeof container.scrollTo === 'function') {
      container.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      container.scrollTop = 0;
    }
  }, [index, scene.navTitle, scene.number]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (overlay || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          'input, textarea, select, [contenteditable="true"], [role="slider"]',
        )
      ) {
        return;
      }
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        goTo(adjacentSceneIndex(index, 1));
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        goTo(adjacentSceneIndex(index, -1));
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(SCENE_COUNT - 1);
      } else if (event.key.toLowerCase() === 'g' || event.key.toLowerCase() === 'п') {
        event.preventDefault();
        setOverlay({ kind: 'overview' });
      } else if (event.key === '?') {
        event.preventDefault();
        setOverlay({ kind: 'glossary', tab: 'terms' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goTo, index, overlay]);

  return (
    <div className="app" data-act={act.tone} data-scene={scene.id}>
      <a className="skip-link" href="#main-content">
        К содержанию
      </a>

      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            aria-label="СИГНАЛ — на первую сцену"
            onClick={() => goTo(0)}
          >
            <BrandMark />
            <span className="brand-word">СИГНАЛ</span>
            <span className="brand-sub" aria-hidden="true">
              от нейрона до LLM
            </span>
          </button>

          <div className="topbar-center" aria-hidden="true">
            <span className="topbar-act">
              {act.eyebrow} · {act.title}
            </span>
            <span className="nav-count">
              {scene.number} / {SCENE_COUNT}
            </span>
          </div>

          <nav className="topbar-actions" aria-label="Навигация и настройки">
            <button
              type="button"
              className="topbar-button"
              aria-label="Все сцены: открыть обзор"
              onClick={() => setOverlay({ kind: 'overview' })}
            >
              <GridIcon />
              <span>Все сцены</span>
            </button>
            <button
              type="button"
              className="topbar-button"
              aria-label="Шпаргалка: термины и источники"
              onClick={() => setOverlay({ kind: 'glossary', tab: 'terms' })}
            >
              <BookIcon />
              <span>Шпаргалка</span>
            </button>
            <button
              type="button"
              className="topbar-button theme-toggle"
              aria-label={`Переключить на ${theme === 'dark' ? 'светлую' : 'тёмную'} тему`}
              title={`Сейчас: ${theme === 'dark' ? 'тёмная' : 'светлая'} тема`}
              onClick={() =>
                setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
              }
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              <span>{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span>
            </button>
          </nav>
        </div>
        <div className="topbar-progress" aria-hidden="true">
          {SCENES.map((item, itemIndex) => (
            <span
              key={item.id}
              className={
                itemIndex < index
                  ? 'is-past'
                  : itemIndex === index
                    ? 'is-current'
                    : undefined
              }
            />
          ))}
        </div>
      </header>

      <main id="main-content" className="deck" tabIndex={-1}>
        <div className="scene-scroll" ref={scrollRef} key={scene.id}>
          <SceneView
            scene={scene}
            onNavigate={goToId}
            onOpenGlossary={(tab = 'terms') =>
              setOverlay({ kind: 'glossary', tab })
            }
          />
        </div>
      </main>

      <footer className="controls" aria-label="Управление презентацией">
        <div className="controls-inner">
          <button
            type="button"
            className="control-btn"
            aria-label="Предыдущая сцена"
            title="Предыдущая сцена (←)"
            disabled={isFirst}
            onClick={() => goTo(adjacentSceneIndex(index, -1))}
          >
            <span aria-hidden="true">←</span>
            <span className="control-label">Назад</span>
          </button>

          <div className="scene-dots" role="group" aria-label="Быстрый переход по сценам">
            {ACTS.map((group) => {
              const scenes = SCENES.filter((item) => item.act === group.id);
              return (
                <div className="dot-group" key={group.id}>
                  {scenes.map((item) => {
                    const itemIndex = getSceneIndex(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="scene-dot"
                        aria-label={`Сцена ${item.number}: ${item.navTitle}`}
                        aria-current={itemIndex === index ? 'step' : undefined}
                        title={`${item.number} · ${item.navTitle}`}
                        onClick={() => goTo(itemIndex)}
                      >
                        <span />
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <span className="key-hint" aria-hidden="true">
            <kbd>←</kbd>
            <kbd>→</kbd> листать
          </span>

          <button
            type="button"
            className="control-btn control-btn--next"
            aria-label="Следующая сцена"
            title="Следующая сцена (→)"
            disabled={isLast}
            onClick={() => goTo(adjacentSceneIndex(index, 1))}
          >
            <span className="control-label">Вперёд</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </footer>

      {overlay?.kind === 'overview' && (
        <Overview
          currentIndex={index}
          onSelect={goToId}
          onClose={() => setOverlay(null)}
        />
      )}
      {overlay?.kind === 'glossary' && (
        <GlossaryPanel
          initialTab={overlay.tab}
          onNavigate={goToId}
          onClose={() => setOverlay(null)}
        />
      )}
    </div>
  );
}

function BrandMark() {
  return (
    <svg
      className="brand-mark"
      viewBox="0 0 36 32"
      width="36"
      height="32"
      aria-hidden="true"
    >
      <path
        d="M3 16h10m10 0h10M13 16l6-9m0 0l7 9m-7-9v18m0 0l-7-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="3" cy="16" r="3" fill="currentColor" />
      <circle cx="19" cy="7" r="3.2" fill="currentColor" />
      <circle cx="29" cy="16" r="3" fill="currentColor" />
      <circle cx="19" cy="25" r="3.2" fill="#ff5a2f" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <rect x="3" y="3" width="5.5" height="5.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="11.5" y="3" width="5.5" height="5.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="3" y="11.5" width="5.5" height="5.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path
        d="M3.2 4.3c2.5-.6 4.9-.2 6.8 1 1.9-1.2 4.3-1.6 6.8-1v11.2c-2.5-.6-4.9-.2-6.8 1-1.9-1.2-4.3-1.6-6.8-1V4.3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M10 5.3v11.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <circle cx="10" cy="10" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10 2v2M10 16v2M2 10h2M16 10h2M4.4 4.4l1.4 1.4M14.2 14.2l1.4 1.4M15.6 4.4l-1.4 1.4M5.8 14.2l-1.4 1.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path
        d="M15.8 12.7A6.6 6.6 0 0 1 7.3 4.2a6.6 6.6 0 1 0 8.5 8.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
