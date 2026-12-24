import { useState } from 'react';
import { VizPanel } from '../ui/VizPanel';

interface TrainingStage {
  tab: string;
  kicker: string;
  title: string;
  what: string;
  chips: string[];
  example:
    | { kind: 'simple'; input: string; output: string }
    | { kind: 'preference'; input: string; chosen: string; rejected: string };
  effects: { weights: number; format: number; behavior: number };
}

const STAGES: readonly TrainingStage[] = [
  {
    tab: 'Претрейн',
    kicker: 'Этап 1 · основное обучение',
    title: 'Претрейн: продолжать текст',
    what: 'Модель миллиарды раз предсказывает следующий токен на огромном корпусе текстов и кода. Ошибка предсказания через градиенты меняет все веса. Здесь возникает большая часть языковых и фактических закономерностей.',
    chips: ['Цель — следующий токен', 'Триллионы токенов', 'Месяцы вычислений'],
    example: { kind: 'simple', input: 'Столица Франции —', output: ' Париж' },
    effects: { weights: 100, format: 15, behavior: 35 },
  },
  {
    tab: 'SFT',
    kicker: 'Этап 2 · инструкции',
    title: 'SFT: следовать инструкциям',
    what: 'Supervised fine-tuning дообучает базовую модель на качественных парах «инструкция → хороший ответ». Она учится формату диалога, полезному стилю и тому, что от неё ждут выполнения задачи, а не просто продолжения текста.',
    chips: ['Пары инструкция–ответ', 'Формат диалога', 'Стиль и полезность'],
    example: {
      kind: 'simple',
      input: 'Объясни фотосинтез в двух предложениях.',
      output:
        'Растения используют свет, чтобы превращать воду и CO₂ в глюкозу и кислород. Этот процесс запасает энергию и поддерживает жизнь на Земле.',
    },
    effects: { weights: 45, format: 95, behavior: 72 },
  },
  {
    tab: 'Предпочтения',
    kicker: 'Этап 3 · обратная связь',
    title: 'Предпочтения и RL',
    what: 'Люди или модели-критики сравнивают ответы, и обучение повышает вероятность выбранных. В задачах с проверяемым ответом — код, математика — награду может давать тест или верификатор. Так поведение становится полезнее и безопаснее, но истинность не гарантируется.',
    chips: ['RLHF / DPO', 'Проверяемая награда', 'Помощь и безопасность'],
    example: {
      kind: 'preference',
      input: 'Как ускорить медленный Python-код?',
      chosen:
        'Сначала измерьте профилировщиком, где проходит время, затем оптимизируйте горячий участок.',
      rejected: 'Просто перепишите всё на другом языке — так всегда быстрее.',
    },
    effects: { weights: 55, format: 88, behavior: 95 },
  },
];

export default function TrainingLab() {
  const [stageIndex, setStageIndex] = useState(0);
  const stage = STAGES[stageIndex];

  return (
    <VizPanel
      label="Три этапа обучения ассистента"
      badge="УЧЕБНАЯ СХЕМА"
      tone="lime"
    >
      <div className="training-steps" role="group" aria-label="Этапы обучения">
        {STAGES.map((item, index) => (
          <button
            key={item.tab}
            type="button"
            className="training-step"
            aria-label={item.tab}
            aria-pressed={stageIndex === index}
            onClick={() => setStageIndex(index)}
          >
            <span className="training-step-number">0{index + 1}</span>
            <span className="training-step-text">
              <span className="micro-label">{item.kicker.split(' · ')[0]}</span>
              <strong>{item.tab}</strong>
            </span>
            <span className="training-step-mark" aria-hidden="true">
              {stageIndex === index ? '●' : '○'}
            </span>
          </button>
        ))}
      </div>

      <div className="training-detail">
        <div className="training-example">
          <div className="example-head">
            <span className="micro-label">Пример</span>
            <span className="example-kind">
              {stage.example.kind === 'preference' ? 'сравнение ответов' : 'предсказание'}
            </span>
          </div>
          <div className="training-bubble training-bubble--input">
            {stage.example.kind === 'preference'
              ? stage.example.input
              : stage.example.input}
          </div>
          {stage.example.kind === 'simple' ? (
            <>
              <div className="training-example-arrow" aria-hidden="true">
                →
              </div>
              <div className="training-bubble training-bubble--output">
                <span className="bubble-label">цель обучения</span>
                {stage.example.output}
              </div>
            </>
          ) : (
            <div className="training-preference">
              <div className="training-bubble training-bubble--chosen">
                <span className="bubble-label">✓ выбрано</span>
                {stage.example.chosen}
              </div>
              <div className="training-bubble training-bubble--rejected">
                <span className="bubble-label">✕ отклонено</span>
                {stage.example.rejected}
              </div>
            </div>
          )}
        </div>

        <div className="training-info">
          <span className="micro-label">{stage.kicker}</span>
          <p role="status" aria-label="Этап обучения" className="training-title">
            {stage.title}
          </p>
          <p className="training-what">{stage.what}</p>
          <div className="training-chips">
            {stage.chips.map((chip) => (
              <span key={chip} className="info-chip">
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="training-effects">
        <EffectBar label="Веса" value={stage.effects.weights} tone="orange" />
        <EffectBar label="Формат" value={stage.effects.format} tone="lime" />
        <EffectBar label="Поведение" value={stage.effects.behavior} tone="blue" />
      </div>

      <div className="viz-nav">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={stageIndex === 0}
          onClick={() => setStageIndex((index) => Math.max(0, index - 1))}
        >
          <span aria-hidden="true">←</span> Предыдущий этап
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={stageIndex === STAGES.length - 1}
          onClick={() =>
            setStageIndex((index) => Math.min(STAGES.length - 1, index + 1))
          }
        >
          Следующий этап <span aria-hidden="true">→</span>
        </button>
      </div>
    </VizPanel>
  );
}

function EffectBar({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: 'orange' | 'lime' | 'blue';
}) {
  return (
    <div className="effect-bar" data-tone={tone}>
      <span>{label}</span>
      <span className="effect-track" aria-hidden="true">
        <span style={{ width: `${value}%` }} />
      </span>
      <span className="effect-value">{value}%</span>
    </div>
  );
}

