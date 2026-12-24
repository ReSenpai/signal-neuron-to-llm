import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';

describe('тёмная тема по умолчанию', () => {
  beforeEach(() => {
    window.localStorage.removeItem('signal-theme');
    delete document.documentElement.dataset.theme;
  });

  it('включает тёмную тему при первом запуске и предлагает переключиться на светлую', () => {
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('dark');
    const toggle = screen.getByRole('button', {
      name: /переключить на светлую тему/i,
    });
    expect(toggle).toBeInTheDocument();
    expect(toggle).toHaveTextContent(/светлая тема/i);
  });

  it('переключает на светлую, сохраняет выбор и восстанавливает его при повторном открытии', async () => {
    const user = userEvent.setup();
    const view = render(<App />);
    await user.click(
      screen.getByRole('button', { name: /переключить на светлую тему/i }),
    );
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem('signal-theme')).toBe('light');
    expect(
      screen.getByRole('button', { name: /переключить на тёмную тему/i }),
    ).toHaveTextContent(/тёмная тема/i);

    view.unmount();
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(
      screen.getByRole('button', { name: /переключить на тёмную тему/i }),
    ).toBeInTheDocument();
  });

  it('игнорирует неизвестное сохранённое значение и остаётся тёмной', () => {
    window.localStorage.setItem('signal-theme', 'neon');
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
