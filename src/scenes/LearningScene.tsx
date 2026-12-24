import LearningLab from '../components/labs/LearningLab';
import { Formula } from '../components/ui/Formula';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function LearningScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--learning">
      <SceneCopy
        scene={scene}
        lead="Обучение — это цикл: сделать предсказание, измерить ошибку, вычислить градиент и чуть-чуть сдвинуть параметры в нужную сторону."
      >
        <div className="scene-formula">
          <Formula
            math="L = \frac{1}{n}\sum_{i=1}^{n}(\hat y_i - y_i)^2, \qquad w \leftarrow w - \eta\,\frac{\partial L}{\partial w}"
            label="Средняя квадратичная ошибка и шаг градиентного спуска для веса"
          />
        </div>
        <ScenePoints
          items={[
            {
              title: 'Предсказание.',
              text: 'Прямая ŷ = wx + b даёт прогноз для каждого x. Пять учебных точек лежат на y = 2x + 1.',
            },
            {
              title: 'Ошибка.',
              text: 'MSE усредняет квадраты промахов: один большой промах штрафуется сильнее нескольких маленьких.',
            },
            {
              title: 'Градиент.',
              text: 'Производные показывают, куда сдвинуть w и b, чтобы ошибка росла. Мы идём в противоположную сторону.',
            },
            {
              title: 'Шаг обучения.',
              text: 'Слишком маленький шаг — медленно, слишком большой — можно перелететь минимум. В большой сети так подстраиваются миллиарды весов.',
            },
          ]}
        />
        <Takeaway>
          Сеть не программируют правилами — она подстраивает числа под данные. В
          LLM тот же принцип, только параметров и данных на много порядков больше.
        </Takeaway>
        <HonestyNote>
          Здесь «сеть» — прямая с двумя параметрами. В глубоких моделях
          градиенты считаются обратным распространением по слоям.
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <LearningLab />
      </div>
    </article>
  );
}

