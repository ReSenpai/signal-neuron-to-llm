import SamplerLab from '../components/labs/SamplerLab';
import { Formula } from '../components/ui/Formula';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function SamplingScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--sampling">
      <SceneCopy
        scene={scene}
        lead="Модель не пишет ответ целиком. Она оценивает вероятности следующего токена, выбирает один вариант, добавляет его в контекст и запускает новый проход."
      >
        <div className="scene-formula">
          <Formula
            math="p_i = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)}"
            label="Вероятность токена равна softmax от логитов, делённых на температуру"
          />
        </div>
        <ScenePoints
          items={[
            {
              title: 'Логиты.',
              text: 'Для каждого токена словаря модель выдаёт сырое число. Softmax превращает эти числа в распределение с суммой 1.',
            },
            {
              title: 'Температура.',
              text: 'T < 1 делает фаворита почти неизбежным, T > 1 размазывает вероятность по хвосту. При T → 0 выбор становится жадным.',
            },
            {
              title: 'Top-k и top-p.',
              text: 'Top-k оставляет k самых вероятных. Top-p берёт минимальный набор с суммарной вероятностью не меньше p и отрезает хвост.',
            },
            {
              title: 'Цикл.',
              text: 'Выбранный токен дописывается в контекст и становится входом для следующего шага. Остановка — по специальному токену или лимиту.',
            },
          ]}
        />
        <Takeaway>
          Один и тот же промпт может дать разные ответы, потому что генерация
          вероятностна. «Правильного» ответа в базе модели нет.
        </Takeaway>
        <HonestyNote>
          Логиты здесь учебные, а вот токены — настоящие одиночные токены
          o200k_base. Вероятности и сэмплирование считаются по-настоящему.
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <SamplerLab />
      </div>
    </article>
  );
}

