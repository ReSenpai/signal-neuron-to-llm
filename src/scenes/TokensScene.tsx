import TokenLab from '../components/labs/TokenLab';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function TokensScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--tokens">
      <SceneCopy
        scene={scene}
        lead="Для модели текст — последовательность целых чисел. Токенизатор режет строку на части, которые часто встречались в обучающих данных."
      >
        <ScenePoints
          items={[
            {
              title: 'BPE.',
              text: 'Начинаем с байтов и многократно сливаем самые частые соседние пары. Получается словарь из десятков или сотен тысяч токенов.',
            },
            {
              title: 'Не слова.',
              text: '«Нейросети» и «столица» в этом словаре — не один токен. Пробел часто прилипает к следующему слову.',
            },
            {
              title: 'Цена языка.',
              text: 'Для русского текста токенов обычно больше, чем для английского. Это влияет на окно, скорость и стоимость API.',
            },
            {
              title: 'Зачем считать?',
              text: 'Лимит контекста, биллинг и позиции внимания измеряются в токенах. У Claude, Gemini, DeepSeek и Llama свои словари.',
            },
          ]}
        />
        <Takeaway>
          Токен — единица чтения и счёта, а не единица смысла. Один и тот же
          текст разные модели разобьют по-разному.
        </Takeaway>
        <HonestyNote>
          В интерактиве — настоящий словарь o200k_base (семейство GPT-4o/4.1/5).
          Соседние байтовые токены одного символа для показа объединены в один
          цветной фрагмент; все ID сохранены.
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <TokenLab />
      </div>
    </article>
  );
}

