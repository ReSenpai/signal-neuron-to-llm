import TrainingLab from '../components/labs/TrainingLab';
import {
  HonestyNote,
  SceneCopy,
  ScenePoints,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

export default function TrainingScene({ scene }: SceneProps) {
  return (
    <article className="scene scene--training">
      <SceneCopy
        scene={scene}
        lead="Базовая модель просто продолжает текст. Чтобы получился ассистент, её дополнительно учат следовать инструкциям, формату диалога и предпочтениям."
      >
        <ScenePoints
          items={[
            {
              title: 'Претрейн.',
              text: 'Триллионы токенов, месяцы вычислений и одна цель: предсказать следующий токен. Здесь появляется основная масса знаний и языковых паттернов.',
            },
            {
              title: 'SFT.',
              text: 'Тысячи–миллионы пар «инструкция → хороший ответ» учат формату помощника: отвечать по делу, держать роль, не игнорировать запрос.',
            },
            {
              title: 'Предпочтения и RL.',
              text: 'RLHF, DPO или обучение с проверяемой наградой повышают вероятность полезных и безопасных ответов. В коде и математике награду может давать тест.',
            },
            {
              title: 'Чего это не даёт.',
              text: 'Выравнивание не гарантирует истинность. Модель всё ещё может галлюцинировать; знания и стиль — не одно и то же.',
            },
          ]}
        />
        <Takeaway>
          Способности в основном закладываются претрейном, а инструкции и
          обратная связь настраивают поведение. Это не «встроенная база фактов».
        </Takeaway>
        <HonestyNote>
          У разных лабораторий свои рецепты и названия этапов; здесь показана
          общая схема. Детали обучения GPT, Claude и DeepSeek не раскрыты полностью.
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <TrainingLab />
      </div>
    </article>
  );
}
