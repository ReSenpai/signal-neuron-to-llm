import { ACTS } from '../content/scenes';
import { HeroSignal } from '../components/HeroSignal';
import type { SceneProps } from './types';

export default function StartScene({ onNavigate }: SceneProps) {
  return (
    <article className="scene scene--hero">
      <div className="hero-copy">
        <p className="hero-kicker">
          <span className="hero-kicker-dot" aria-hidden="true" />
          Интерактивная презентация
          <span className="hero-kicker-sep" aria-hidden="true">
            /
          </span>
          16 сцен · 4 акта
        </p>

        <h1 className="hero-title" aria-label="От одного нейрона до LLM">
          <span className="hero-title-line">От одного</span>{' '}
          <span className="hero-title-line">нейрона</span>{' '}
          <span className="hero-title-line hero-title-line--accent">
            до <span className="hero-llm">LLM</span>
          </span>
        </h1>

        <p className="hero-lead">
          Пройдите путь от одной формулы до агента, который читает файлы,
          запускает тесты и возвращается с ответом. Без магии: честная
          математика, настоящие механизмы и интерактивные примеры.
        </p>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => onNavigate('neuron')}
          >
            Начать с нуля <span aria-hidden="true">→</span>
          </button>
          <span className="hero-duration">
            <ClockIcon />≈ 30 минут · 15 интерактивов
          </span>
        </div>

        <div className="hero-acts" aria-label="Четыре акта путешествия">
          {ACTS.filter((act) => act.id !== 'intro').map((act) => (
            <div className="hero-act" key={act.id} data-tone={act.tone}>
              <span className="hero-act-index">{act.index}</span>
              <span className="hero-act-copy">
                <strong>{act.title}</strong>
                <span>{act.blurb}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="hero-visual" role="group" aria-label="Живая схема сигнала">
        <div className="hero-board">
          <div className="hero-board-head">
            <span className="board-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="hero-board-title">
              forward pass <em>· живая сеть</em>
            </span>
            <span className="hero-board-badge">учебная схема</span>
          </div>
          <div className="hero-board-canvas">
            <HeroSignal />
          </div>
          <div className="hero-board-foot">
            <span>
              <i className="hero-legend-dot hero-legend-dot--live" aria-hidden="true" />
              выбранный путь
            </span>
            <span>
              <i className="hero-legend-dot" aria-hidden="true" />
              все связи
            </span>
            <span className="hero-board-note">схема, не реальные веса</span>
          </div>
        </div>

        <div className="hero-float-card hero-float-card--top" aria-hidden="true">
          <span>01</span>
          <strong>сигнал</strong>
        </div>
        <div className="hero-float-card hero-float-card--bottom" aria-hidden="true">
          <span>16</span>
          <strong>остановок</strong>
        </div>
      </div>
    </article>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M10 5.7v4.6l3 1.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
