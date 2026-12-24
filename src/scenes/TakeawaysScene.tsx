import TakeawaysLab from '../components/labs/TakeawaysLab';
import {
  HonestyNote,
  SceneCopy,
  Takeaway,
} from '../components/ui/SceneCopy';
import type { SceneProps } from './types';

const PILLARS = [
  {
    number: '01',
    title: 'Основа',
    text: 'Умножение, сложение, нелинейность. Обучение меняет веса, инференс — нет.',
  },
  {
    number: '02',
    title: 'Язык',
    text: 'Токены → эмбеддинги → внимание → трансформер → вероятности следующего токена.',
  },
  {
    number: '03',
    title: 'Память',
    text: 'Контекст временный. Кэши экономят вычисления, но не заменяют понимание и не являются памятью о вас.',
  },
  {
    number: '04',
    title: 'Агент',
    text: 'Модель предлагает. Харнес собирает контекст, запускает инструменты, проверяет права и ведёт цикл.',
  },
] as const;

export default function TakeawaysScene({
  scene,
  onNavigate,
  onOpenGlossary,
}: SceneProps) {
  return (
    <article className="scene scene--takeaways">
      <SceneCopy
        scene={scene}
        lead="LLM не думает как человек и не хранит ответы в базе. Это огромная обученная функция, которая по контексту оценивает следующий токен. Всё остальное — инженерия вокруг неё."
      >
        <div className="pillar-grid" aria-label="Четыре опоры понимания LLM">
          {PILLARS.map((pillar) => (
            <div className="pillar-card" key={pillar.number}>
              <span className="pillar-number">{pillar.number}</span>
              <strong>{pillar.title}</strong>
              <p>{pillar.text}</p>
            </div>
          ))}
        </div>
        <Takeaway>
          Теперь у вас есть карта. Возвращайтесь к интерактивам, когда захотите
          проверить интуицию.
        </Takeaway>
        <HonestyNote>
          Сайт объясняет общие принципы; детали проприетарных моделей не
          раскрыты. Первоисточники и словарь терминов — в «Шпаргалке».
        </HonestyNote>
      </SceneCopy>
      <div className="scene-viz">
        <TakeawaysLab
          onOpenGlossary={onOpenGlossary}
          onRestart={() => onNavigate('start')}
        />
      </div>
    </article>
  );
}
