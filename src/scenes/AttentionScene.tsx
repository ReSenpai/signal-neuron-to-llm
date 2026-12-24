import AttentionLab from '../components/labs/AttentionLab';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function AttentionScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--attention">
      <SceneCopy
        scene={scene}
        lead="Внимание позволяет токену «она» собрать информацию из разных мест предложения и понять, что речь о рыбе, а не о коте."
      >
        <ScenePoints
          items={[
            {
              title: 'Три роли.',
              text: 'Каждый токен строит запрос Q, ключ K и значение V тремя обучаемыми проекциями.',
            },
            {
              title: 'Мягкий выбор.',
              text: 'Скалярное произведение Q и K даёт оценку совместимости; softmax превращает оценки в доли внимания.',
            },
            {
              title: 'Причинная маска.',
              text: 'В decoder-only модели токен видит только себя и токены слева. Будущее закрыто, иначе обучение подсматривало бы ответ.',
            },
            {
              title: 'Много голов.',
              text: 'Несколько голов внимания параллельно ищут разные связи: синтаксис, повторы, отсылки. Их результаты складываются.',
            },
          ]}
        />
        <Takeaway>
          Внимание — не сознание, а взвешенный обмен информацией между
          токенами. Но именно он связывает слова в контекст.
        </Takeaway>
        <HonestyNote>
          Веса на схеме — учебная матрица из одной «головы». Настоящие веса LLM
          не раскрыты и зависят от модели.
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <AttentionLab />
      </div>
    </article>
  );
}

