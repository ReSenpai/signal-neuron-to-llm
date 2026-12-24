import { useState } from 'react';
import { Formula } from '../ui/Formula';
import { VizPanel } from '../ui/VizPanel';

const TOKENS = ['Кот', 'не', 'съел', 'рыбу', 'потому', 'что', 'она', 'была', 'сытой'];

interface Stage {
  id: 'input' | 'attention' | 'add' | 'mlp' | 'norm' | 'repeat' | 'logits';
  tab: string;
  title: string;
  description: string;
  formula: string;
  formulaLabel: string;
}

const STAGES: readonly Stage[] = [
  {
    id: 'input',
    tab: 'Вход',
    title: 'Вход: токен + позиция',
    description:
      'ID токена превращается в вектор из таблицы эмбеддингов. К нему добавляется информация о позиции в последовательности — иначе модель не отличила бы «кот съел рыбу» от «рыба съела кота».',
    formula: 'x_0 = E(\\text{token}) + P(\\text{position})',
    formulaLabel: 'Икс нулевое равно эмбеддинг токена плюс позиционный вектор',
  },
  {
    id: 'attention',
    tab: 'Внимание',
    title: 'Внимание по контексту',
    description:
      'Каждый токен формирует запрос Q и сравнивает его с ключами K предыдущих токенов. Полученные веса смешивают значения V — вектор «она» вбирает сведения из «рыбу» и других слов.',
    formula:
      '\\operatorname{Attention}(Q,K,V)=\\operatorname{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V',
    formulaLabel: 'Внимание равно softmax от Q на K транспонированное, делённое на корень из размерности ключа, умноженное на V',
  },
  {
    id: 'add',
    tab: 'Сложить',
    title: 'Сложить и нормализовать',
    description:
      'Результат внимания не заменяет исходный вектор, а прибавляется к нему. Остаточная связь позволяет сигналу и градиенту идти в обход блока. Затем слой нормализации выравнивает масштаб.',
    formula: 'x \\leftarrow \\operatorname{Norm}\\!\\left(x + \\operatorname{Attention}(\\operatorname{Norm}(x))\\right)',
    formulaLabel: 'Икс обновляется: к иксу прибавляется внимание от нормированного икса, затем результат нормируется',
  },
  {
    id: 'mlp',
    tab: 'MLP',
    title: 'MLP: подумать над каждым токеном',
    description:
      'Полносвязная сеть обрабатывает каждый токен отдельно от остальных. Она расширяет вектор, применяет нелинейность и сжимает обратно. Здесь оседают многие выученные шаблоны и факты.',
    formula: 'x \\leftarrow \\operatorname{Norm}\\!\\left(x + \\operatorname{MLP}(\\operatorname{Norm}(x))\\right)',
    formulaLabel: 'Икс обновляется: к иксу прибавляется MLP от нормированного икса, затем результат нормируется',
  },
  {
    id: 'norm',
    tab: 'Нормализация',
    title: 'Сложить и нормализовать',
    description:
      'После MLP снова работает остаточная связь и нормализация. Получился уточнённый вектор для каждого токена — его можно передавать в следующий такой же блок.',
    formula: 'x_{\\ell+1} = \\operatorname{Norm}\\!\\left(x_\\ell + \\operatorname{MLP}(\\operatorname{Norm}(x_\\ell))\\right)',
    formulaLabel: 'Выход слоя эль плюс один — нормированная сумма входа слоя и MLP от нормированного входа',
  },
  {
    id: 'repeat',
    tab: 'Повтор',
    title: 'Повторить для следующего слоя',
    description:
      'Тот же блок — внимание, MLP, остаточные связи — повторяется много раз. Ранние слои чаще ловят соседние слова и синтаксис, глубокие — более абстрактные связи. Точное число слоёв зависит от модели и обычно не раскрывается у проприетарных LLM.',
    formula: '\\text{блок} \\times N',
    formulaLabel: 'Блок повторяется N раз',
  },
  {
    id: 'logits',
    tab: 'Логиты',
    title: 'Проекция на словарь',
    description:
      'После последней нормализации вектор последнего токена умножается на большую матрицу вывода. Получается по одному логиту на каждый токен словаря — исходные оценки для следующего шага генерации.',
    formula: '\\text{logits} = \\operatorname{Norm}(x)\\,W_{\\text{vocab}}^\\top',
    formulaLabel: 'Логиты равны нормированному иксу, умноженному на транспонированную матрицу словаря',
  },
];

export default function TransformerLab() {
  const [stageIndex, setStageIndex] = useState(1);
  const stage = STAGES[stageIndex];

  const isInput = stage.id === 'input';
  const isAttention = stage.id === 'attention';
  const isMlp = stage.id === 'mlp';
  const isAdd = stage.id === 'add';
  const isNorm = stage.id === 'norm';
  const isRepeat = stage.id === 'repeat';
  const isLogits = stage.id === 'logits';

  return (
    <VizPanel
      label="Устройство блока трансформера"
      badge="СХЕМА · N СЛОЁВ УСЛОВНО"
      tone="blue"
    >
      <div className="transformer-visual">
        <div className="tf-canvas">
          <div className={`tf-side tf-side--input ${isInput ? 'is-active' : ''}`}>
            <span className="micro-label">вход</span>
            <strong>Эмбеддинг + позиция</strong>
            <div className="tf-token-cloud" aria-hidden="true">
              {TOKENS.slice(0, 6).map((token, index) => (
                <span key={token} style={{ animationDelay: `${index * 90}ms` }}>
                  {token}
                </span>
              ))}
            </div>
          </div>

          <div className="tf-stack" aria-hidden="true">
            {[0, 1, 2].map((layer) => (
              <div
                key={layer}
                className={`tf-layer ${isRepeat ? 'is-repeat' : ''}`}
              >
                <span className="tf-layer-label">
                  {layer === 2 ? 'слой N' : `слой ${layer + 1}`}
                </span>
                <div className="tf-residual" />
                <span className={`tf-norm ${isAdd || isNorm ? 'is-active' : ''}`}>
                  Norm
                </span>
                <span className={`tf-block tf-block--attn ${isAttention ? 'is-active' : ''}`}>
                  <strong>Внимание</strong>
                  <small>обмен между токенами</small>
                </span>
                <span className={`tf-add ${isAdd ? 'is-active' : ''}`}>+</span>
                <span className={`tf-norm ${isMlp || isNorm ? 'is-active' : ''}`}>
                  Norm
                </span>
                <span className={`tf-block tf-block--mlp ${isMlp ? 'is-active' : ''}`}>
                  <strong>MLP</strong>
                  <small>каждый токен отдельно</small>
                </span>
                <span className={`tf-add ${isAdd || isNorm ? 'is-active' : ''}`}>+</span>
              </div>
            ))}
            <div className="tf-more">⋮ &nbsp; и так N раз</div>
          </div>

          <div className={`tf-side tf-side--output ${isLogits ? 'is-active' : ''}`}>
            <span className="micro-label">выход</span>
            <strong>Логиты</strong>
            <div className="tf-logit-bars" aria-hidden="true">
              <span style={{ height: '30%' }} />
              <span style={{ height: '55%' }} />
              <span style={{ height: '100%' }} />
              <span style={{ height: '44%' }} />
              <span style={{ height: '22%' }} />
            </div>
            <small>оценки для каждого токена словаря</small>
          </div>
        </div>
      </div>

      <div
        className="transformer-stages"
        role="group"
        aria-label="Этапы обработки в трансформере"
      >
        {STAGES.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="transformer-stage"
            aria-label={item.tab}
            aria-pressed={stageIndex === index}
            onClick={() => setStageIndex(index)}
          >
            <span className="transformer-stage-number">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span>{item.tab}</span>
          </button>
        ))}
      </div>

      <div className="transformer-detail">
        <div className="tf-detail-head">
          <span className="micro-label">
            Этап {stageIndex + 1} из {STAGES.length}
          </span>
          <p role="status" aria-label="Текущий этап" className="tf-status">
            {stage.title}
          </p>
        </div>
        <p className="tf-description">{stage.description}</p>
        <div className="tf-formula">
          <Formula math={stage.formula} block label={stage.formulaLabel} />
        </div>
      </div>

      <div className="viz-nav">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setStageIndex((index) => Math.max(0, index - 1))}
          disabled={stageIndex === 0}
        >
          <span aria-hidden="true">←</span> Предыдущий этап
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() =>
            setStageIndex((index) => Math.min(STAGES.length - 1, index + 1))
          }
          disabled={stageIndex === STAGES.length - 1}
        >
          Следующий этап <span aria-hidden="true">→</span>
        </button>
      </div>
    </VizPanel>
  );
}

