import {
  ACTS,
  SCENES,
  getSceneIndex,
  type SceneId,
} from '../content/scenes';
import { Modal } from './Modal';

interface OverviewProps {
  currentIndex: number;
  onSelect: (id: SceneId) => void;
  onClose: () => void;
}

export function Overview({ currentIndex, onSelect, onClose }: OverviewProps) {
  return (
    <Modal labelledBy="overview-title" onClose={onClose} className="overview-modal">
      <header className="modal-head overview-head">
        <div>
          <p className="eyebrow eyebrow--dark">Навигатор · 16 сцен · 4 акта</p>
          <h2 id="overview-title">Карта презентации</h2>
          <p className="modal-lead">
            Можно идти по порядку, а можно сразу прыгнуть в интересное место.
            Прогресс не теряется — вы просто нажимаете на карточку.
          </p>
        </div>
        <button
          type="button"
          className="modal-close"
          aria-label="Закрыть обзор"
          data-autofocus
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </header>

      <div className="overview-body">
        {ACTS.map((act) => {
          const scenes = SCENES.filter((scene) => scene.act === act.id);
          return (
            <section className="overview-act" key={act.id} data-tone={act.tone}>
              <div className="overview-act-head">
                <span className="overview-act-index">{act.index}</span>
                <div>
                  <h3>{act.title}</h3>
                  <p>{act.blurb}</p>
                </div>
              </div>
              <div className="overview-grid">
                {scenes.map((scene) => {
                  const sceneIndex = getSceneIndex(scene.id);
                  const isCurrent = sceneIndex === currentIndex;
                  return (
                    <button
                      type="button"
                      key={scene.id}
                      className="overview-card"
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={() => onSelect(scene.id)}
                    >
                      <span className="overview-card-number">{scene.number}</span>
                      <span className="overview-card-text">
                        <strong>{scene.navTitle}</strong>
                        <span>{scene.title}</span>
                      </span>
                      <span className="overview-card-arrow" aria-hidden="true">
                        {isCurrent ? '●' : '↗'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <footer className="modal-foot overview-foot">
        <span className="keyboard-note">
          <kbd>←</kbd> <kbd>→</kbd> листать <span>·</span> <kbd>G</kbd> обзор
          <span>·</span> <kbd>?</kbd> шпаргалка
        </span>
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Вернуться к презентации
        </button>
      </footer>
    </Modal>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <path
        d="M4 4l12 12M16 4L4 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

