import type { ComponentType } from 'react';
import type { SceneId } from '../content/scenes';
import AnatomyScene from './AnatomyScene';
import AttentionScene from './AttentionScene';
import CachingScene from './CachingScene';
import ContextScene from './ContextScene';
import EmbeddingsScene from './EmbeddingsScene';
import HarnessScene from './HarnessScene';
import InferenceScene from './InferenceScene';
import LearningScene from './LearningScene';
import NeuronScene from './NeuronScene';
import SamplingScene from './SamplingScene';
import ScaleScene from './ScaleScene';
import StartScene from './StartScene';
import TakeawaysScene from './TakeawaysScene';
import TokensScene from './TokensScene';
import TrainingScene from './TrainingScene';
import TransformerScene from './TransformerScene';
import type { SceneProps } from './types';

const SCENE_COMPONENTS: Record<SceneId, ComponentType<SceneProps>> = {
  start: StartScene,
  neuron: NeuronScene,
  learning: LearningScene,
  tokens: TokensScene,
  embeddings: EmbeddingsScene,
  attention: AttentionScene,
  transformer: TransformerScene,
  sampling: SamplingScene,
  training: TrainingScene,
  scale: ScaleScene,
  inference: InferenceScene,
  context: ContextScene,
  caching: CachingScene,
  harness: HarnessScene,
  anatomy: AnatomyScene,
  takeaways: TakeawaysScene,
};

export function SceneView(props: SceneProps) {
  const SceneComponent = SCENE_COMPONENTS[props.scene.id];
  return <SceneComponent {...props} />;
}

