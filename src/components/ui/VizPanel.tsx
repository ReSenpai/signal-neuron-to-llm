import type { ReactNode } from 'react';

interface VizPanelProps {
  label: string;
  badge?: string;
  tone?: 'orange' | 'blue' | 'lime' | 'sky' | 'pink' | 'violet';
  actions?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function VizPanel({
  label,
  badge,
  tone = 'orange',
  actions,
  footer,
  className = '',
  children,
}: VizPanelProps) {
  return (
    <section
      className={`viz-panel ${className}`.trim()}
      data-tone={tone}
      aria-label={label}
    >
      <header className="viz-head">
        <div className="viz-head-left">
          <span className="viz-label">{label}</span>
        </div>
        <div className="viz-head-right">
          {badge && <span className="viz-badge">{badge}</span>}
          {actions}
        </div>
      </header>
      <div className="viz-body">{children}</div>
      {footer && <footer className="viz-foot">{footer}</footer>}
    </section>
  );
}

