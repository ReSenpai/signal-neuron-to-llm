import ScaleLab from '../components/labs/ScaleLab';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function ScaleScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--scale">
      <SceneCopy
        scene={scene}
        lead="Больше параметров — больше ёмкости, но и больше памяти. Современные модели часто разрежают вычисления через MoE, однако все веса всё равно нужно где-то хранить."
      >
        <ScenePoints
          items={[
            {
              title: 'Параметры.',
              text: 'Это обучаемые числа: веса и смещения. «7B» значит семь миллиардов параметров; «671B» — шестьсот семьдесят один миллиард.',
            },
            {
              title: 'Dense vs MoE.',
              text: 'Плотная модель использует все параметры на каждом токене. MoE выбирает несколько экспертов из многих: вычислений меньше, но хранить нужно весь набор.',
            },
            {
              title: 'Память весов.',
              text: 'Параметры × байт на параметр. 70 млрд в BF16 — около 140 ГБ; в 4 битах — около 35 ГБ. Это только веса, без KV-кэша и активаций.',
            },
            {
              title: 'Масштаб не гарантия.',
              text: 'Зависимости «параметры–данные–вычисления» эмпирические. Качество зависит ещё от архитектуры, данных и постобучения.',
            },
          ]}
        />
        <Takeaway>
          MoE экономит вычисления на токен, но не отменяет хранение всех
          параметров. Точные размеры современных флагманских GPT и Claude не
          раскрыты.
        </Takeaway>
        <HonestyNote>
          Калькулятор показывает только арифметику весов. Реальный расход памяти
          включает KV-кэш, активации, буферы и накладные расходы движка инференса.
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <ScaleLab />
      </div>
    </article>
  );
}
