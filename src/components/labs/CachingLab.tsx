import { useMemo, useState } from 'react';
import { kvCacheBytes, kvCacheBytesPerToken, type KvCacheConfig } from '../../lib/memory';
import {
  formatBytesBinary,
  formatNumber,
} from '../../lib/format';
import { RangeControl } from '../ui/RangeControl';
import { VizPanel } from '../ui/VizPanel';

type CacheTab = 'kv' | 'prefix';
type KvMode = 'gqa' | 'mha';

const PREFIX_BLOCKS = [
  { id: 'system', label: 'Система', tokens: 1200, tone: 'orange' },
  { id: 'tools', label: 'Инструменты', tokens: 1800, tone: 'blue' },
  { id: 'file', label: 'Файл проекта', tokens: 4900, tone: 'lime' },
] as const;

const QUESTION_TOKENS = 120;
const PREFIX_TOKENS = PREFIX_BLOCKS.reduce((sum, block) => sum + block.tokens, 0);
const TOTAL_REQUEST_TOKENS = PREFIX_TOKENS + QUESTION_TOKENS;

function gbLabel(bytes: number): string {
  const gb = bytes / 1e9;
  return `${formatNumber(gb, gb < 10 ? 2 : gb < 100 ? 1 : 0)} ГБ`;
}

export default function CachingLab() {
  const [tab, setTab] = useState<CacheTab>('kv');
  const [mode, setMode] = useState<KvMode>('gqa');
  const [contextTokens, setContextTokens] = useState(8192);
  const [timestamp, setTimestamp] = useState(false);

  const config: KvCacheConfig = useMemo(
    () => ({
      layers: 32,
      kvHeads: mode === 'gqa' ? 8 : 32,
      headDim: 128,
      bytesPerElement: 2,
    }),
    [mode],
  );
  const perToken = kvCacheBytesPerToken(config);
  const totalBytes = kvCacheBytes(contextTokens, config);

  const hitTokens = timestamp ? 0 : PREFIX_TOKENS;
  const hitShare = hitTokens / TOTAL_REQUEST_TOKENS;

  return (
    <VizPanel
      label="Два разных кэша"
      badge="KV-КЭШ vs КЭШ ПРЕФИКСА"
      tone="violet"
    >
      <div className="cache-tabs" role="group" aria-label="Какой кэш смотрим">
        <button
          type="button"
          className="cache-tab"
          aria-pressed={tab === 'kv'}
          onClick={() => setTab('kv')}
        >
          <span className="cache-tab-number">01</span>
          <span>
            <strong>KV-кэш</strong>
            <small>внутри одного запуска</small>
          </span>
        </button>
        <button
          type="button"
          className="cache-tab"
          aria-pressed={tab === 'prefix'}
          onClick={() => setTab('prefix')}
        >
          <span className="cache-tab-number">02</span>
          <span>
            <strong>Кэш префикса</strong>
            <small>между запросами</small>
          </span>
        </button>
      </div>

      {tab === 'kv' ? (
        <div className="kv-view">
          <div className="kv-config">
            <div className="kv-mode" role="group" aria-label="Число KV-голов">
              <button
                type="button"
                className="segment-button segment-button--small"
                aria-pressed={mode === 'gqa'}
                onClick={() => setMode('gqa')}
              >
                GQA · 8 голов
              </button>
              <button
                type="button"
                className="segment-button segment-button--small"
                aria-pressed={mode === 'mha'}
                onClick={() => setMode('mha')}
              >
                MHA · 32 головы
              </button>
            </div>
            <RangeControl
              label="Длина контекста, токенов"
              value={contextTokens}
              min={1024}
              max={131072}
              step={1024}
              onChange={setContextTokens}
              display={formatNumber(contextTokens, 0)}
              tone="lime"
            />
          </div>

          <div className="kv-layout">
            <div className="kv-visual-card" aria-hidden="true">
              <div className="kv-visual-head">
                <span className="micro-label">Что лежит в памяти</span>
                <span className="micro-label">K + V на каждый токен</span>
              </div>
              <div className="kv-layer-stack">
                {[1, 2, 3].map((layer) => (
                  <div className="kv-layer-row" key={layer}>
                    <span className="kv-layer-name">слой {layer}</span>
                    <div className="kv-cells">
                      {Array.from({ length: 10 }, (_, index) => (
                        <span className="kv-cell" key={index}>
                          <i>K</i>
                          <i>V</i>
                        </span>
                      ))}
                      <span className="kv-ellipsis">…</span>
                    </div>
                  </div>
                ))}
                <div className="kv-layer-more">⋮ ещё 30 слоёв</div>
              </div>
              <p className="kv-visual-foot">
                Чем длиннее контекст, тем больше строк и столбцов нужно хранить.
              </p>
            </div>

            <div className="kv-stats">
              <div className="kv-stat">
                <span className="micro-label">На один токен</span>
                <output className="kv-per-token" aria-label="KV-кэш на токен">
                  {formatBytesBinary(perToken)}
                </output>
                <small>2 × 32 слоя × {config.kvHeads} KV-голов × 128 × 2 байта</small>
              </div>
              <div className="kv-stat kv-stat--accent">
                <span className="micro-label">Весь контекст</span>
                <output
                  className="kv-total"
                  aria-label="Размер KV-кэша"
                  data-value={(totalBytes / 1e9).toFixed(6)}
                >
                  {gbLabel(totalBytes)}
                </output>
                <small>
                  {formatNumber(contextTokens, 0)} токенов ·{' '}
                  {mode === 'gqa' ? 'GQA' : 'MHA'} · BF16
                </small>
              </div>
              <div className="kv-stat kv-stat--plain">
                <span className="micro-label">Конфигурация</span>
                <strong>Llama 3 8B · 32 слоя · d=128</strong>
                <small>Пример из технического отчёта Llama 3.</small>
              </div>
            </div>
          </div>

          <div className="kv-note">
            <span className="info-dot">i</span>
            <p>
              <strong>GQA</strong> делит 32 головы запросов на 8 групп KV-голов —
              кэш в 4 раза меньше, чем у MHA. Но он всё равно растёт линейно с
              длиной контекста. Его не надо путать с кэшем префикса.
            </p>
          </div>
        </div>
      ) : (
        <div className="prefix-view">
          <div className="prefix-console">
            <div className="prefix-requests">
              {[1, 2].map((requestNumber) => (
                <div className="prefix-request" key={requestNumber}>
                  <span className="prefix-request-number">Запрос {requestNumber}</span>
                  <div className="prefix-blocks">
                    {PREFIX_BLOCKS.map((block, index) => (
                      <span
                        key={block.id}
                        className="prefix-block"
                        data-tone={block.tone}
                        data-kind={
                          timestamp && index === 0
                            ? 'broken'
                            : hitTokens > 0
                              ? 'cached'
                              : 'dirty'
                        }
                      >
                        <strong>
                          {index === 0 && timestamp
                            ? `Система + 12:0${requestNumber}`
                            : block.label}
                        </strong>
                        <small>{formatNumber(block.tokens, 0)} токенов</small>
                      </span>
                    ))}
                    <span className="prefix-block prefix-block--new" data-tone="pink">
                      <strong>Вопрос {requestNumber}</strong>
                      <small>{formatNumber(QUESTION_TOKENS, 0)} токенов</small>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="prefix-audit">
              <div className="prefix-metric">
                <span className="micro-label">Переиспользовано префикса</span>
                <output
                  className="prefix-hit"
                  aria-label="Совпало токенов префикса"
                  data-value={hitTokens}
                >
                  {formatNumber(hitTokens, 0)}
                </output>
                <small>из {formatNumber(TOTAL_REQUEST_TOKENS, 0)} токенов запроса</small>
              </div>
              <div className="prefix-meter" aria-hidden="true">
                <span style={{ width: `${hitShare * 100}%` }} data-empty={hitTokens === 0 ? 'true' : undefined} />
              </div>
              <div className="prefix-legend">
                <span>
                  <i className="legend-swatch legend-swatch--green" aria-hidden="true" />
                  взято из кэша
                </span>
                <span>
                  <i className="legend-swatch legend-swatch--orange" aria-hidden="true" />
                  считается заново
                </span>
              </div>
            </div>
          </div>

          <label className="timestamp-toggle">
            <input
              type="checkbox"
              checked={timestamp}
              onChange={(event) => setTimestamp(event.target.checked)}
            />
            <span className="switch-ui" aria-hidden="true" />
            <span>
              <strong>Добавить метку времени в начало системного промпта</strong>
              <small>Одно маленькое изменение в самом начале — и что произойдёт?</small>
            </span>
          </label>

          <p
            className="prefix-status"
            role="status"
            aria-label="Статус кэша префикса"
            data-broken={timestamp ? 'true' : undefined}
          >
            {timestamp
              ? 'Кэш не сработал: изменился самый первый блок, поэтому префикс больше не совпадает. Пересчитывается весь запрос.'
              : 'Кэш сработал: 7 900 из 8 020 токенов взяты из кэша. Prefill нужен только для нового хвоста — вопроса.'}
          </p>

          <div className="prefix-note">
            <span className="info-dot">i</span>
            <p>
              Кэш префикса требует <strong>точного совпадения начала</strong>{' '}
              запроса. Поэтому стабильные блоки — систему, инструменты, правила
              проекта — ставят первыми, а изменчивое (дату, вопрос) — в конец.
              Anthropic поддерживает автоматическое кэширование и явные точки
              cache_control, OpenAI — автоматическое переиспользование подходящих
              префиксов; минимальная длина, TTL и скидки зависят от модели.
            </p>
          </div>
        </div>
      )}
    </VizPanel>
  );
}
