import EmbeddingLab from '../components/labs/EmbeddingLab';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function EmbeddingsScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--embeddings">
      <SceneCopy
        scene={scene}
        lead="Каждый ID превращается в вектор — эмбеддинг. Похожие по употреблению токены оказываются рядом в многомерном пространстве, а направления кодируют отношения."
      >
        <ScenePoints
          items={[
            {
              title: 'Таблица, а не формула.',
              text: 'Эмбеддинг — обучаемая строка чисел. Модель сама находит координаты, полезные для предсказания следующего токена.',
            },
            {
              title: 'Близость — это угол.',
              text: 'Косинусная близость сравнивает направления. 1 — почти одно и то же, 0 — ничего общего, −1 — противоположности.',
            },
            {
              title: 'Аналогии.',
              text: 'Разность векторов может отражать отношение: «король − мужчина + женщина» даёт точку рядом с «королевой».',
            },
            {
              title: 'Тысячи измерений.',
              text: 'На карте — два условных измерения для наглядности. В реальной LLM вектор токена — тысячи чисел, а позиционная информация добавляется поверх.',
            },
          ]}
        />
        <Takeaway>
          Смысл здесь — не определение из словаря, а геометрия, выученная из
          миллионов контекстов.
        </Takeaway>
        <HonestyNote>
          Координаты и слова подобраны вручную. Это не фрагмент реальных
          эмбеддингов GPT, Claude или DeepSeek — только демонстрация принципа.
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <EmbeddingLab />
      </div>
    </article>
  );
}
