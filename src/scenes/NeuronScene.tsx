import NeuronLab from '../components/labs/NeuronLab';
import { Formula } from '../components/ui/Formula';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function NeuronScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--neuron">
      <SceneCopy
        scene={scene}
        lead="Нейрон — не мыслящая клетка, а функция. Он умножает входы на веса, складывает их со смещением и пропускает результат через нелинейность."
      >
        <div className="scene-formula">
          <Formula
            math="z = w_1 x_1 + w_2 x_2 + b, \qquad a = f(z)"
            label="Формула нейрона: z равно сумме взвешенных входов плюс смещение; a равно f от z"
          />
        </div>
        <ScenePoints
          items={[
            {
              title: 'Входы и веса.',
              text: 'x — числа, w — насколько вход важен. Положительный вес усиливает сигнал, отрицательный тормозит.',
            },
            {
              title: 'Смещение.',
              text: 'b сдвигает сумму и позволяет нейрону быть активным даже при нулевых входах.',
            },
            {
              title: 'Нелинейность.',
              text: 'ReLU, сигмоида или tanh изгибают выход. Без неё вся сеть схлопнулась бы в одну линейную функцию.',
            },
            {
              title: 'Где это в LLM?',
              text: 'Те же операции — внутри MLP-блоков трансформера; только нейронов и связей на много порядков больше.',
            },
          ]}
        />
        <Takeaway>
          Нейрон — это функция. Нейросеть — композиция таких функций, обученная
          на данных.
        </Takeaway>
        <HonestyNote>
          Биологический нейрон устроен гораздо сложнее. Здесь — полезная
          математическая идеализация, с которой начинаются современные сети.
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <NeuronLab />
      </div>
    </article>
  );
}

