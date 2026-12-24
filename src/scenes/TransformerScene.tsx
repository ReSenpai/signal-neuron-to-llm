import TransformerLab from '../components/labs/TransformerLab';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function TransformerScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--transformer">
      <SceneCopy
        scene={scene}
        lead="Трансформер — это стопка одинаковых блоков. В каждом токены обмениваются информацией на внимании, затем каждый проходит через MLP — и всё это с остаточными связями."
      >
        <ScenePoints
          items={[
            {
              title: 'Один блок.',
              text: 'Сначала внимание, потом MLP. Перед каждым — нормализация, после каждого — прибавление к исходному вектору.',
            },
            {
              title: 'Остаточный поток.',
              text: 'Вектор токена — общая «шина». Блок не перезаписывает её, а добавляет поправку, поэтому сигнал и градиент доходят до глубоких слоёв.',
            },
            {
              title: 'MLP.',
              text: 'Обычно расширяет вектор в 4 раза, применяет нелинейность и сжимает обратно; современные модели часто используют gated-варианты вроде SwiGLU.',
            },
            {
              title: 'Глубина.',
              text: 'Блоков могут быть десятки или сотни. У GPT-2 small — 12 слоёв; у проприетарных LLM точные числа и детали не опубликованы.',
            },
          ]}
        />
        <Takeaway>
          Трансформер — не магический «мозг», а повторяемый строительный блок,
          который десятки раз уточняет представление каждого токена.
        </Takeaway>
        <HonestyNote>
          На схеме условно показаны три слоя. Реальные пропорции, число голов и
          детали нормализации зависят от архитектуры.
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <TransformerLab />
      </div>
    </article>
  );
}

