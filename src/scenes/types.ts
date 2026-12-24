import type { SceneId, SceneMeta } from '../content/scenes';

export interface SceneProps {
  scene: SceneMeta;
  onNavigate: (id: SceneId) => void;
  onOpenGlossary?: (tab?: 'terms' | 'sources') => void;
}

