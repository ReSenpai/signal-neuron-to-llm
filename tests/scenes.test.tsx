import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { SCENES } from '../src/content/scenes';

const INTERACTIVE_LABELS = [
  ['neuron', 'Выход нейрона'],
  ['learning', 'Ошибка MSE'],
  ['tokens', 'Текст для токенизации'],
  ['embeddings', 'Карта слов'],
  ['attention', 'Главный источник внимания'],
  ['transformer', 'Текущий этап'],
  ['sampling', 'Температура T'],
  ['training', 'Этап обучения'],
  ['scale', 'Память весов'],
  ['inference', 'Состояние инференса'],
  ['context', 'Статус контекста'],
  ['caching', 'KV-кэш на токен'],
  ['harness', 'Шаг агента'],
  ['anatomy', 'Этапы путешествия запроса'],
  ['takeaways', 'Мифы об LLM'],
] as const;

describe('интеграция сцен в презентацию', () => {
  beforeEach(() => {
    window.location.hash = '';
  });

  it('титул содержит живой интерактивный экран и призыв начать', () => {
    window.location.hash = '#/start';
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /От одного нейрона до LLM/i,
    );
    expect(screen.getByRole('button', { name: /Начать с нуля/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Живая схема сигнала')).toBeInTheDocument();
  });

  it.each(INTERACTIVE_LABELS)(
    'сцена %s содержит настоящий интерактив, а не заглушку',
    (sceneId, label) => {
      window.location.hash = `#/${sceneId}`;
      render(<App />);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByLabelText(label)).toBeInTheDocument();
      expect(document.title).toContain(SCENES.find((scene) => scene.id === sceneId)!.navTitle);
    },
  );

  it('каждая сцена имеет собственный заголовок и элементы управления плеером', () => {
    for (const scene of SCENES) {
      window.location.hash = `#/${scene.id}`;
      const view = render(<App />);
      const title = screen.getByRole('heading', { level: 1 });
      expect(title.textContent?.trim().length ?? 0).toBeGreaterThan(7);
      expect(screen.getByText(`${scene.number} / 16`)).toBeInTheDocument();
      view.unmount();
    }
  });

  it('кнопка «Открыть источники» на финальной сцене открывает вкладку источников', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/takeaways';
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Открыть источники/i }));
    const dialog = screen.getByRole('dialog', { name: /Шпаргалка/i });
    expect(within(dialog).getByRole('tab', { name: /Источники/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(
      within(dialog).getByRole('link', { name: /Attention Is All You Need/i }),
    ).toBeInTheDocument();
  });

  it('кнопка «Открыть глоссарий» на финальной сцене открывает термины', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/takeaways';
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Открыть глоссарий/i }));
    const dialog = screen.getByRole('dialog', { name: /Шпаргалка/i });
    expect(within(dialog).getByRole('tab', { name: /Термины/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(within(dialog).getByRole('searchbox', { name: /Поиск/i })).toBeInTheDocument();
  });
});
