import { useEffect, useId, useState } from 'react';
import {
  tokenizeForDisplay,
  type TokenizedDisplay,
} from '../../lib/tokens';
import { formatNumber } from '../../lib/format';
import { VizPanel } from '../ui/VizPanel';

const DEFAULT_TEXT = 'Нейросети учатся на примерах.';
const EXAMPLES = [
  { label: 'Нейросети', text: DEFAULT_TEXT },
  { label: 'Привет, мир!', text: 'Привет, мир!' },
  { label: 'столица', text: 'столица' },
  { label: '+ 12345', text: '12345' },
] as const;
const TONES = ['orange', 'blue', 'lime', 'sky', 'violet', 'pink'] as const;

function pluralTokens(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'токен';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'токена';
  return 'токенов';
}

function toneFor(ids: number[]): string {
  const seed = ids.reduce((sum, id) => sum + id, 0);
  return TONES[seed % TONES.length];
}

function visibleText(text: string): string {
  return text
    .replaceAll(' ', '␣')
    .replaceAll('\n', '↵')
    .replaceAll('\t', '⇥');
}

export default function TokenLab() {
  const textareaId = useId();
  const [text, setText] = useState(DEFAULT_TEXT);
  const [result, setResult] = useState<TokenizedDisplay | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (text.length === 0) {
      setResult({ ids: [], pieces: [] });
      setLoading(false);
      setError(null);
      return () => {
        active = false;
      };
    }
    setLoading(true);
    setError(null);
    tokenizeForDisplay(text)
      .then((next) => {
        if (!active) return;
        setResult(next);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Токенизатор не загрузился. Обновите страницу и попробуйте ещё раз.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [text]);

  const count = result?.ids.length ?? 0;
  const charsPerToken = count > 0 ? text.length / count : 0;

  return (
    <VizPanel
      label="Токенизатор текста"
      badge="O200K_BASE · НАСТОЯЩИЙ BPE"
      tone="blue"
      actions={<span className="live-pill">в браузере</span>}
    >
      <div className="token-editor">
        <label className="token-input-label" htmlFor={textareaId}>
          <span className="micro-label">Текст для токенизации</span>
          <span className="token-input-hint">до 180 символов</span>
        </label>
        <textarea
          id={textareaId}
          className="token-textarea"
          value={text}
          rows={3}
          maxLength={180}
          spellCheck={false}
          aria-label="Текст для токенизации"
          onChange={(event) => setText(event.target.value)}
        />
        <div className="token-examples" role="group" aria-label="Примеры текста">
          <span className="micro-label">Примеры</span>
          {EXAMPLES.map((example) => (
            <button
              key={example.label}
              type="button"
              className="example-chip"
              onClick={() => setText(example.text)}
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>

      <div className="token-stats">
        <div className="token-stat token-stat--main">
          <span className="micro-label">Токенов</span>
          <output
            className="token-count"
            aria-label="Количество токенов"
            data-value={count}
          >
            {loading && !result ? '…' : `${formatNumber(count, 0)} ${pluralTokens(count)}`}
          </output>
        </div>
        <div className="token-stat">
          <span className="micro-label">Символов</span>
          <strong className="token-stat-value">{formatNumber(text.length, 0)}</strong>
        </div>
        <div className="token-stat">
          <span className="micro-label">Символов на токен</span>
          <strong className="token-stat-value">
            {count > 0 ? formatNumber(charsPerToken, 1) : '—'}
          </strong>
        </div>
        <div className="token-stat-note">
          <span className="info-dot">i</span>
          Для русского языка токенов часто больше, чем для английского: часть
          слов делится на несколько кусков.
        </div>
      </div>

      <div className="token-output-head">
        <span className="micro-label">Как это видит токенизатор</span>
        <span className="token-legend-note">
          <span aria-hidden="true">␣</span> — пробел · под фрагментом его ID
        </span>
      </div>

      <div
        className="token-output"
        role="group"
        aria-label="Разбиение на токены"
        aria-busy={loading}
      >
        {error && <p className="token-error">{error}</p>}
        {!error && loading && !result && (
          <p className="token-empty">Считаем токены настоящим BPE-словарём…</p>
        )}
        {!error && result && result.pieces.length === 0 && (
          <p className="token-empty">
            Пусто. Напишите слово или фразу — здесь появятся токены.
          </p>
        )}
        {!error &&
          result?.pieces.map((piece, index) => (
            <span
              key={`${piece.ids.join('-')}-${index}`}
              className="token-chip"
              data-tone={toneFor(piece.ids)}
              title={`ID: ${piece.ids.join(', ')}`}
            >
              <span className="token-chip-text">{visibleText(piece.text)}</span>
              <span className="token-chip-id">
                {piece.ids.map((id) => `#${id}`).join(' + ')}
              </span>
            </span>
          ))}
      </div>

      <p className="token-footnote">
        <strong>Что такое BPE?</strong> Алгоритм начинает с байтов и раз за
        разом сливает самые частые пары. «Нейросети» и «столица» в этом словаре
        разбиваются на несколько токенов. У Claude, Gemini, DeepSeek и Llama
        другие словари — число токенов для той же фразы может отличаться.
      </p>
    </VizPanel>
  );
}

