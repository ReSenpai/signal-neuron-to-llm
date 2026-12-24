import InferenceLab from '../components/labs/InferenceLab';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function InferenceScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--inference">
      <SceneCopy
        scene={scene}
        lead="Инференс — это выполнение обученной модели. Сначала она одним проходом читает весь промпт, затем добавляет по одному токену; веса при этом не меняются."
      >
        <ScenePoints
          items={[
            {
              title: 'Prefill.',
              text: 'Токены промпта обрабатываются параллельно. Считаются Q, K, V для каждого слоя и заполняется KV-кэш; время до первого токена (TTFT) зависит в основном от этого этапа и очереди.',
            },
            {
              title: 'Decode.',
              text: 'Каждый следующий токен — отдельный прямой проход. Модель читает прошлое из KV-кэша, а не пересчитывает весь контекст заново.',
            },
            {
              title: 'Где нагрузка.',
              text: 'Prefill хорошо параллелится и упирается в вычисления. Decode чаще упирается в пропускную способность памяти: на один токен читается много весов и кэша.',
            },
            {
              title: 'Батчинг.',
              text: 'Несколько запросов можно обрабатывать вместе, чтобы лучше загрузить GPU. Это повышает общую пропускную способность, но может увеличить задержку одного ответа.',
            },
          ]}
        />
        <Takeaway>
          Модель не «печатает» готовый ответ из памяти — она делает новый прямой
          проход на каждый сгенерированный токен.
        </Takeaway>
        <HonestyNote>
          Здесь показана логика этапов, а не реальные миллисекунды. Задержка
          зависит от GPU, батча, длины контекста и движка (vLLM, TensorRT-LLM и др.).
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <InferenceLab />
      </div>
    </article>
  );
}

