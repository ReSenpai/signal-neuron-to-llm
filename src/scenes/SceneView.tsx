import type { SceneId, SceneMeta } from '../content/scenes';

export interface SceneProps {
  scene: SceneMeta;
  onNavigate: (id: SceneId) => void;
}

/**
 * Временный рендерер для TDD-цикла навигации.
 * На следующем цикле каждая сцена получит собственный интерактивный компонент.
 */
export function SceneView({ scene, onNavigate }: SceneProps) {
  if (scene.id === 'start') {
    return (
      <article className="scene scene--placeholder">
        <div className="scene-copy">
          <p className="eyebrow">Интерактивная презентация</p>
          <h1>От одного нейрона до LLM</h1>
          <p className="scene-lead">{scene.summary}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('neuron')}
          >
            Начать с нуля <span aria-hidden="true">→</span>
          </button>
        </div>
      </article>
    );
  }

  if (scene.id === 'neuron') {
    return (
      <article className="scene scene--placeholder">
        <div className="scene-copy">
          <p className="eyebrow">
            Сцена {scene.number} · Кирпичи
          </p>
          <h1>{scene.title}</h1>
          <p className="scene-lead">{scene.summary}</p>
          <label className="range-row">
            <span>вход x₁</span>
            <input
              type="range"
              min="-2"
              max="2"
              step="0.1"
              defaultValue="0.4"
              aria-label="вход x₁"
            />
          </label>
        </div>
      </article>
    );
  }

  return (
    <article className="scene scene--placeholder">
      <div className="scene-copy">
        <p className="eyebrow">
          Сцена {scene.number} · {scene.navTitle}
        </p>
        <h1>{scene.title}</h1>
        <p className="scene-lead">{scene.summary}</p>
      </div>
    </article>
  );
}

