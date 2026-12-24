import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AnatomyLab from '../src/components/labs/AnatomyLab';
import AttentionLab from '../src/components/labs/AttentionLab';
import CachingLab from '../src/components/labs/CachingLab';
import ContextLab from '../src/components/labs/ContextLab';
import EmbeddingLab from '../src/components/labs/EmbeddingLab';
import HarnessLab from '../src/components/labs/HarnessLab';
import InferenceLab from '../src/components/labs/InferenceLab';
import LearningLab from '../src/components/labs/LearningLab';
import NeuronLab from '../src/components/labs/NeuronLab';
import SamplerLab from '../src/components/labs/SamplerLab';
import ScaleLab from '../src/components/labs/ScaleLab';
import TakeawaysLab from '../src/components/labs/TakeawaysLab';
import TokenLab from '../src/components/labs/TokenLab';
import TrainingLab from '../src/components/labs/TrainingLab';
import TransformerLab from '../src/components/labs/TransformerLab';

describe('NeuronLab', () => {
  it('пересчитывает выход нейрона при изменении входа и активации', async () => {
    const user = userEvent.setup();
    render(<NeuronLab />);
    const output = screen.getByLabelText('Выход нейрона');
    expect(Number(output.getAttribute('data-value'))).toBeCloseTo(0.75, 2);
    fireEvent.change(screen.getByRole('slider', { name: /вход x₁/i }), {
      target: { value: '-2' },
    });
    expect(Number(output.getAttribute('data-value'))).toBeLessThan(0.2);
    await user.click(screen.getByRole('button', { name: /^ReLU$/i }));
    expect(Number(output.getAttribute('data-value'))).toBe(0);
    expect(output).toHaveTextContent('0,00');
  });
});

describe('LearningLab', () => {
  it('делает шаг градиентного спуска, уменьшает MSE и умеет сбрасываться', async () => {
    const user = userEvent.setup();
    render(<LearningLab />);
    const loss = screen.getByLabelText('Ошибка MSE');
    const before = Number(loss.getAttribute('data-value'));
    expect(before).toBeGreaterThan(1);
    await user.click(screen.getByRole('button', { name: /^Шаг обучения$/i }));
    expect(Number(loss.getAttribute('data-value'))).toBeLessThan(before);
    await user.click(screen.getByRole('button', { name: /^Сбросить$/i }));
    expect(Number(loss.getAttribute('data-value'))).toBeCloseTo(before, 8);
  });
});

describe('TokenLab', () => {
  it('показывает 10 настоящих токенов и пересчитывает новую строку', async () => {
    render(<TokenLab />);
    const count = await screen.findByLabelText('Количество токенов');
    await waitFor(() => {
      expect(count.getAttribute('data-value')).toBe('10');
    });
    fireEvent.change(screen.getByLabelText('Текст для токенизации'), {
      target: { value: 'Привет, мир! 42' },
    });
    await waitFor(() => {
      expect(Number(count.getAttribute('data-value'))).toBeGreaterThan(2);
    });
    expect(count.textContent).toMatch(/\d+\s+токен/);
  });
});

describe('EmbeddingLab', () => {
  it('находит соседей слова и переключает векторные аналогии', async () => {
    const user = userEvent.setup();
    render(<EmbeddingLab />);
    expect(screen.getByLabelText('Результат аналогии')).toHaveTextContent(
      /королева/i,
    );
    await user.click(screen.getByRole('button', { name: /^География$/i }));
    expect(screen.getByLabelText('Результат аналогии')).toHaveTextContent(/Москва/i);
    await user.click(screen.getByRole('button', { name: /^кот$/i }));
    expect(
      screen.getByRole('heading', { name: /Ближайшие к «кот»/i }),
    ).toBeInTheDocument();
    const neighbours = screen.getByLabelText('Ближайшие соседи');
    expect(within(neighbours).getAllByRole('listitem')[0]).toHaveTextContent(
      /кошка/i,
    );
  });
});

describe('AttentionLab', () => {
  it('показывает, что «она» смотрит на «рыбу», и пересчитывает выбор', async () => {
    const user = userEvent.setup();
    render(<AttentionLab />);
    expect(screen.getByRole('button', { name: /^она$/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByLabelText('Главный источник внимания')).toHaveTextContent(
      /рыбу/i,
    );
    expect(
      Number(screen.getByLabelText('Доля главного источника').getAttribute('data-value')),
    ).toBeGreaterThan(60);
    await user.click(screen.getByRole('button', { name: /^Кот$/i }));
    expect(screen.getByLabelText('Главный источник внимания')).toHaveTextContent(/Кот/i);
    expect(
      Number(screen.getByLabelText('Доля главного источника').getAttribute('data-value')),
    ).toBeCloseTo(100, 1);
  });
});

describe('TransformerLab', () => {
  it('переключает этапы блока и листает их по порядку', async () => {
    const user = userEvent.setup();
    render(<TransformerLab />);
    const status = screen.getByRole('status', { name: /Текущий этап/i });
    expect(status).toHaveTextContent(/Внимание/i);
    await user.click(screen.getByRole('button', { name: /^MLP/i }));
    expect(status).toHaveTextContent(/MLP/i);
    await user.click(screen.getByRole('button', { name: /Следующий этап/i }));
    expect(status).toHaveTextContent(/Сложить/i);
  });
});

describe('SamplerLab', () => {
  it('меняет распределение температурой и top-k, сэмплирует и очищает выборку', async () => {
    const user = userEvent.setup();
    render(<SamplerLab />);
    const paris = screen.getByLabelText('Вероятность Paris');
    const baseline = Number(paris.getAttribute('data-value'));
    fireEvent.change(screen.getByRole('slider', { name: /Температура T/i }), {
      target: { value: '2' },
    });
    const hot = Number(paris.getAttribute('data-value'));
    expect(hot).toBeLessThan(baseline);
    fireEvent.change(screen.getByRole('slider', { name: /Top-k/i }), {
      target: { value: '1' },
    });
    expect(Number(paris.getAttribute('data-value'))).toBeCloseTo(1, 4);
    const samples = screen.getByRole('list', { name: /Ваши сэмплы/i });
    expect(within(samples).queryAllByRole('listitem')).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: /Сэмплировать/i }));
    expect(within(samples).getAllByRole('listitem')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: /Очистить сэмплы/i }));
    expect(within(samples).queryAllByRole('listitem')).toHaveLength(0);
  });
});

describe('TrainingLab', () => {
  it('показывает три этапа обучения и переключает их', async () => {
    const user = userEvent.setup();
    render(<TrainingLab />);
    const stage = screen.getByRole('status', { name: /Этап обучения/i });
    expect(stage).toHaveTextContent(/Претрейн/i);
    await user.click(screen.getByRole('button', { name: /SFT/i }));
    expect(stage).toHaveTextContent(/SFT/i);
    await user.click(screen.getByRole('button', { name: /Следующий этап/i }));
    expect(stage).toHaveTextContent(/Предпочтения/i);
  });
});

describe('ScaleLab', () => {
  it('считает память весов для размера модели и точности', async () => {
    const user = userEvent.setup();
    render(<ScaleLab />);
    const memory = screen.getByLabelText('Память весов');
    expect(Number(memory.getAttribute('data-value'))).toBeCloseTo(140, 0);
    await user.click(screen.getByRole('button', { name: /4 бита/i }));
    expect(Number(memory.getAttribute('data-value'))).toBeCloseTo(35, 0);
    await user.click(screen.getByRole('button', { name: /7 млрд/i }));
    expect(Number(memory.getAttribute('data-value'))).toBeCloseTo(3.5, 0);
  });
});

describe('InferenceLab', () => {
  it('проходит prefill, затем генерирует токены по одному и сбрасывается', async () => {
    const user = userEvent.setup();
    render(<InferenceLab />);
    expect(screen.getByLabelText('Состояние инференса')).toHaveTextContent(/prefill/i);
    await user.click(screen.getByRole('button', { name: /Выполнить prefill/i }));
    expect(screen.getByLabelText('Состояние инференса')).toHaveTextContent(
      /Prefill завершён/i,
    );
    const count = screen.getByLabelText('Сгенерировано токенов');
    expect(Number(count.getAttribute('data-value'))).toBe(0);
    await user.click(screen.getByRole('button', { name: /Сгенерировать токен/i }));
    expect(Number(count.getAttribute('data-value'))).toBe(1);
    await user.click(screen.getByRole('button', { name: /^Сбросить$/i }));
    expect(Number(count.getAttribute('data-value'))).toBe(0);
  });
});

describe('ContextLab', () => {
  it('показывает переполнение окна и восстанавливает бюджет после отключения блоков', async () => {
    const user = userEvent.setup();
    render(<ContextLab />);
    const used = screen.getByLabelText('Занято токенов');
    expect(Number(used.getAttribute('data-value'))).toBe(15450);
    await user.click(screen.getByRole('button', { name: /^Окно 8\s*000/ }));
    expect(screen.getByLabelText('Статус контекста')).toHaveTextContent(/не помещается/i);
    await user.click(screen.getByRole('checkbox', { name: /Фрагменты файлов/i }));
    await user.click(screen.getByRole('checkbox', { name: /Результаты тестов/i }));
    expect(Number(used.getAttribute('data-value'))).toBe(7450);
    expect(screen.getByLabelText('Статус контекста')).toHaveTextContent(/помещается/i);
  });
});

describe('CachingLab', () => {
  it('считает KV-кэш, сравнивает GQA с MHA и ломает кэш префикса меткой времени', async () => {
    const user = userEvent.setup();
    render(<CachingLab />);
    expect(screen.getByLabelText('KV-кэш на токен')).toHaveTextContent(/128/);
    const kv = screen.getByLabelText('Размер KV-кэша');
    expect(Number(kv.getAttribute('data-value'))).toBeCloseTo(1.073741824, 4);
    await user.click(screen.getByRole('button', { name: /MHA/i }));
    expect(Number(kv.getAttribute('data-value'))).toBeCloseTo(4.294967296, 4);
    await user.click(screen.getByRole('button', { name: /Кэш префикса/i }));
    const hit = screen.getByLabelText('Совпало токенов префикса');
    expect(Number(hit.getAttribute('data-value'))).toBe(7900);
    await user.click(
      screen.getByRole('checkbox', { name: /метку времени/i }),
    );
    expect(Number(hit.getAttribute('data-value'))).toBe(0);
    expect(screen.getByLabelText('Статус кэша префикса')).toHaveTextContent(
      /не сработал/i,
    );
  });
});

describe('HarnessLab', () => {
  it('ведёт по шагам агентного цикла, показывает tool call и умеет начать сначала', async () => {
    const user = userEvent.setup();
    render(<HarnessLab />);
    expect(screen.getByLabelText('Шаг агента')).toHaveTextContent('1 / 6');
    await user.click(screen.getByRole('button', { name: /Следующий шаг/i }));
    expect(screen.getByLabelText('Шаг агента')).toHaveTextContent('2 / 6');
    expect(screen.getAllByText(/read_file/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: /^Сначала$/i }));
    expect(screen.getByLabelText('Шаг агента')).toHaveTextContent('1 / 6');
  });
});

describe('AnatomyLab', () => {
  it('позволяет прыгнуть к сэмплеру и пролистать путешествие запроса', async () => {
    const user = userEvent.setup();
    render(<AnatomyLab />);
    expect(
      screen.getByRole('heading', { name: /Задача и сборка контекста/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Шаг 5: Сэмплер/i }));
    expect(screen.getByRole('heading', { name: /Сэмплер/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Следующий шаг/i }));
    expect(
      screen.getByRole('heading', { name: /Харнес исполняет инструмент/i }),
    ).toBeInTheDocument();
  });
});

describe('TakeawaysLab', () => {
  it('раскрывает мифы, открывает глоссарий и источники, запускает заново', async () => {
    const user = userEvent.setup();
    const onOpenGlossary = vi.fn();
    const onRestart = vi.fn();
    render(
      <TakeawaysLab onOpenGlossary={onOpenGlossary} onRestart={onRestart} />,
    );
    const myth = screen.getByRole('button', {
      name: /хранит ответы в базе данных/i,
    });
    expect(myth).toHaveAttribute('aria-expanded', 'false');
    await user.click(myth);
    expect(myth).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Знания распределены по весам/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Открыть глоссарий/i }));
    expect(onOpenGlossary).toHaveBeenCalledWith('terms');
    await user.click(screen.getByRole('button', { name: /Открыть источники/i }));
    expect(onOpenGlossary).toHaveBeenCalledWith('sources');
    await user.click(screen.getByRole('button', { name: /Пройти заново/i }));
    expect(onRestart).toHaveBeenCalledOnce();
  });
});
