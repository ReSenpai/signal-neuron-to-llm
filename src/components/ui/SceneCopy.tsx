import type { ReactNode } from 'react';
import { getAct, type SceneMeta } from '../../content/scenes';

interface SceneCopyProps {
  scene: SceneMeta;
  title?: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  takeaway?: ReactNode;
  note?: ReactNode;
  className?: string;
}

export function SceneCopy({
  scene,
  title,
  lead,
  children,
  takeaway,
  note,
  className = '',
}: SceneCopyProps) {
  const act = getAct(scene.act);
  return (
    <div className={`scene-copy ${className}`.trim()}>
      <p className="scene-kicker">
        <span className="scene-kicker-number">{scene.number}</span>
        <span className="scene-kicker-line" aria-hidden="true" />
        <span>
          {act.eyebrow} · {act.title}
        </span>
      </p>
      <h1 className="scene-title">{title ?? scene.title}</h1>
      <p className="scene-lead">{lead ?? scene.summary}</p>
      {children}
      {takeaway && <Takeaway>{takeaway}</Takeaway>}
      {note && <HonestyNote>{note}</HonestyNote>}
    </div>
  );
}

export function Takeaway({
  children,
  label = 'Запомнить',
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <aside className="takeaway">
      <span className="takeaway-label">
        <BoltIcon />
        {label}
      </span>
      <p>{children}</p>
    </aside>
  );
}

export function HonestyNote({ children }: { children: ReactNode }) {
  return (
    <p className="honesty-note">
      <InfoIcon />
      <span>{children}</span>
    </p>
  );
}

interface ScenePointsProps {
  items: { title?: string; text: ReactNode }[];
}

/** Короткие тезисы сцены: один абзац = одна мысль. */
export function ScenePoints({ items }: ScenePointsProps) {
  return (
    <ul className="scene-points">
      {items.map((item, index) => (
        <li key={item.title ?? index}>
          <span className="point-number" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <p>
            {item.title && <strong>{item.title} </strong>}
            {item.text}
          </p>
        </li>
      ))}
    </ul>
  );
}

function BoltIcon() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path
        d="M11.2 1.8 4.3 11h5l-.8 7.2L15.7 8h-5l.5-6.2Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 9v5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="10" cy="6.2" r="1" fill="currentColor" />
    </svg>
  );
}
