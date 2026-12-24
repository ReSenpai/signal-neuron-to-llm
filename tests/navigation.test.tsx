import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';

function renderAt(hash?: string) {
  if (hash) window.location.hash = hash;
  return render(<App />);
}

describe('презентационный плеер', () => {
  beforeEach(() => {
    window.location.hash = '';
  });

  it('открывает титульную сцену с крупным заголовком и счётчиком', () => {
    renderAt();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /от одного нейрона до LLM/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('01 / 16')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /начать с нуля/i })).toBeInTheDocument();
  });

  it('запускает путешествие кнопкой «Начать с нуля» и обновляет hash', async () => {
    const user = userEvent.setup();
    renderAt();
    await user.click(screen.getByRole('button', { name: /начать с нуля/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /один нейрон/i }),
      ).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/neuron');
    expect(screen.getByText('02 / 16')).toBeInTheDocument();
  });

  it('листает вперёд и назад, блокируя выход за края', async () => {
    const user = userEvent.setup();
    renderAt();
    expect(screen.getByRole('button', { name: /предыдущая сцена/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /следующая сцена/i }));
    expect(screen.getByText('02 / 16')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /предыдущая сцена/i }));
    expect(screen.getByText('01 / 16')).toBeInTheDocument();
  });

  it('поддерживает клавиши ArrowRight, ArrowLeft, Home и End', async () => {
    const user = userEvent.setup();
    renderAt();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('02 / 16')).toBeInTheDocument();
    await user.keyboard('{End}');
    expect(screen.getByText('16 / 16')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /следующая сцена/i })).toBeDisabled();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByText('15 / 16')).toBeInTheDocument();
    await user.keyboard('{Home}');
    expect(screen.getByText('01 / 16')).toBeInTheDocument();
  });

  it('не перелистывает сцену, когда пользователь двигает ползунок', async () => {
    const user = userEvent.setup();
    renderAt('#/neuron');
    const range = screen.getByRole('slider', { name: /вход x₁/i });
    const before = (range as HTMLInputElement).value;
    fireEvent.change(range, { target: { value: '0.8' } });
    expect((range as HTMLInputElement).value).not.toBe(before);
    range.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('02 / 16')).toBeInTheDocument();
    expect(screen.queryByText('03 / 16')).not.toBeInTheDocument();
  });

  it('открывает глубокую ссылку на нужную сцену', () => {
    renderAt('#/attention');
    expect(
      screen.getByRole('heading', { level: 1, name: /кто на кого смотрит/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('06 / 16')).toBeInTheDocument();
  });

  it('открывает обзор, переходит по карте и закрывает его', async () => {
    const user = userEvent.setup();
    renderAt();
    await user.click(screen.getByRole('button', { name: /все сцены/i }));
    const dialog = screen.getByRole('dialog', { name: /карта презентации/i });
    await user.click(within(dialog).getByRole('button', { name: /токены/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /не слова, а токены/i }),
      ).toBeInTheDocument();
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.location.hash).toBe('#/tokens');
  });

  it('ищет по глоссарию, переходит к сцене термина и закрывается', async () => {
    const user = userEvent.setup();
    renderAt();
    await user.click(screen.getByRole('button', { name: /шпаргалка/i }));
    const dialog = screen.getByRole('dialog', { name: /шпаргалка/i });
    const search = within(dialog).getByRole('searchbox', { name: /поиск/i });
    await user.type(search, 'KV-кэш');
    expect(within(dialog).getByText('KV-кэш')).toBeInTheDocument();
    expect(within(dialog).queryByText('Токен')).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /к сцене/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /два разных кэша/i }),
      ).toBeInTheDocument();
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
