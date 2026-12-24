import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface FormulaProps {
  math: string;
  block?: boolean;
  label?: string;
  className?: string;
}

/** Формула рендерится KaTeX локально; для скринридера задаётся словесная метка. */
export function Formula({ math, block = false, label, className = '' }: FormulaProps) {
  const html = useMemo(
    () =>
      katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
        strict: 'ignore',
        output: 'html',
      }),
    [math, block],
  );
  return (
    <span
      className={`formula ${block ? 'formula--block' : ''} ${className}`.trim()}
      role="math"
      aria-label={label ?? math}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

