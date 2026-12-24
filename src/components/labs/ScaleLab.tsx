import { useMemo, useState } from 'react';
import { weightMemoryGB } from '../../lib/memory';
import { formatNumber } from '../../lib/format';
import { VizPanel } from '../ui/VizPanel';

const PRESETS = [
  {
    label: '7 млрд',
    paramsB: 7,
    note: 'Компактная плотная модель: все параметры участвуют в обработке каждого токена.',
  },
  {
    label: '70 млрд',
    paramsB: 70,
    note: 'Крупная плотная модель. Именно такой размер часто выбирают для локального запуска в квантованном виде.',
  },
  {
    label: '405 млрд',
    paramsB: 405,
    note: 'Llama 3.1 405B — плотная модель: на каждом токене активны все параметры.',
  },
  {
    label: '671 млрд',
    paramsB: 671,
    note: 'DeepSeek-V3 — MoE-модель: 671 млрд параметров всего, но около 37 млрд активных на токен. Хранить всё равно нужно все веса.',
  },
] as const;

const BIT_OPTIONS = [
  { bits: 4, label: '4 бита', note: 'сильная квантизация' },
  { bits: 8, label: '8 бит', note: 'распространённая квантизация' },
  { bits: 16, label: '16 бит', note: 'BF16 / FP16 — базовое хранение' },
] as const;

const METER_MAX_GB = 700;

export default function ScaleLab() {
  const [paramsB, setParamsB] = useState(70);
  const [bits, setBits] = useState(16);

  const preset = PRESETS.find((item) => item.paramsB === paramsB) ?? PRESETS[1];
  const bitInfo = BIT_OPTIONS.find((item) => item.bits === bits) ?? BIT_OPTIONS[2];
  const memoryGB = useMemo(
    () => weightMemoryGB(paramsB * 1e9, bits),
    [paramsB, bits],
  );
  const meterWidth = Math.min(100, (memoryGB / METER_MAX_GB) * 100);

  return (
    <VizPanel
      label="Калькулятор памяти модели"
      badge="АРИФМЕТИКА, НЕ БЕНЧМАРК"
      tone="lime"
    >
      <div className="scale-controls">
        <div className="scale-control-group">
          <span className="micro-label">Размер модели</span>
          <div className="scale-preset-row" role="group" aria-label="Размер модели">
            {PRESETS.map((item) => (
              <button
                key={item.label}
                type="button"
                className="scale-preset"
                aria-label={item.label}
                aria-pressed={paramsB === item.paramsB}
                onClick={() => setParamsB(item.paramsB)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="scale-control-group">
          <span className="micro-label">Точность хранения весов</span>
          <div className="scale-bit-row" role="group" aria-label="Точность хранения весов">
            {BIT_OPTIONS.map((item) => (
              <button
                key={item.bits}
                type="button"
                className="scale-bit"
                aria-pressed={bits === item.bits}
                onClick={() => setBits(item.bits)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="scale-readout">
        <div className="scale-readout-main">
          <span className="micro-label">Память только весов</span>
          <p className="scale-big-number">
            <output
              aria-label="Память весов"
              data-value={memoryGB.toFixed(4)}
            >
              {formatNumber(memoryGB, memoryGB < 10 ? 1 : 0)} ГБ
            </output>
          </p>
          <p className="scale-formula">
            {formatNumber(paramsB, 0)} млрд параметров × {bits} бит ÷ 8 ={' '}
            {formatNumber(memoryGB, memoryGB < 10 ? 1 : 0)} ГБ
          </p>
        </div>
        <div className="scale-gauge-card">
          <div className="scale-gauge-head">
            <span className="micro-label">Ориентиры по памяти</span>
            <span className="scale-bit-note">{bitInfo.note}</span>
          </div>
          <div className="scale-gauge" aria-hidden="true">
            <div
              className="scale-gauge-fill"
              style={{ width: `${meterWidth}%` }}
              data-overflow={memoryGB > METER_MAX_GB ? 'true' : undefined}
            />
            <span className="scale-gauge-marker" style={{ left: '3.4%' }} />
            <span className="scale-gauge-marker" style={{ left: '11.4%' }} />
            <span className="scale-gauge-marker" style={{ left: '91.4%' }} />
          </div>
          <div className="scale-gauge-labels" aria-hidden="true">
            <span>24 ГБ · одна карта</span>
            <span>80 ГБ · ускоритель</span>
            <span>640 ГБ · сервер</span>
          </div>
        </div>
      </div>

      <p className="scale-note">{preset.note}</p>

      <div className="scale-compare">
        <article className="scale-card">
          <span className="micro-label">Плотная модель · dense</span>
          <strong>Все параметры — на каждом токене</strong>
          <p>
            Больше параметров обычно означает больше вычислений на токен. Память
            под веса растёт линейно.
          </p>
        </article>
        <article className="scale-card scale-card--moe">
          <span className="micro-label">Разреженная · MoE</span>
          <strong>Несколько экспертов из многих</strong>
          <p>
            DeepSeek-V3: 671 млрд всего / ~37 млрд активных. Это экономит
            вычисления, но не хранение всех весов.
          </p>
        </article>
      </div>

      <p className="scale-footnote">
        Только веса. Сверху добавятся KV-кэш, активации, буферы и накладные
        расходы движка. 1 ГБ здесь = 10⁹ байт.
      </p>
    </VizPanel>
  );
}
