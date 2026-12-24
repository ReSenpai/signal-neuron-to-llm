export type ContextKind = 'system' | 'tool' | 'user' | 'assistant' | 'result';

export interface ContextAddition {
  kind: ContextKind;
  label: string;
  tokens: number;
}

export interface ToolModelAction {
  kind: 'tool';
  thought: string;
  tool: string;
  args: string;
}

export type AgentModelAction =
  | { kind: 'idle' }
  | ToolModelAction
  | { kind: 'final'; text: string };

export interface AgentHarnessView {
  kind: 'build' | 'wait' | 'run' | 'result' | 'done';
  title: string;
  lines: string[];
}

export interface AgentStep {
  id: number;
  actor: 'harness' | 'model';
  actorLabel: string;
  title: string;
  summary: string;
  adds: ContextAddition[];
  model: AgentModelAction;
  harness: AgentHarnessView;
}

/** Учебный сценарий одного агентного цикла: починить функцию sum(a, b). */
export const AGENT_STEPS: readonly AgentStep[] = [
  {
    id: 0,
    actor: 'harness',
    actorLabel: 'Харнес',
    title: 'Собирает контекст',
    summary:
      'Берёт системные правила, схемы инструментов и задачу пользователя, добавляет карту репозитория. Модель пока не вызывается.',
    adds: [
      { kind: 'system', label: 'Системные правила и стиль', tokens: 900 },
      {
        kind: 'tool',
        label: 'Схема инструментов: read_file, edit_file, run_tests',
        tokens: 1300,
      },
      { kind: 'user', label: 'Задача: «Почини sum(a, b) в src/sum.js»', tokens: 80 },
    ],
    model: { kind: 'idle' },
    harness: {
      kind: 'build',
      title: 'Сборка запроса',
      lines: [
        'chat template: system + user',
        'tools: 3 JSON-схемы прикреплены',
        'context: 2 280 токенов готовы',
      ],
    },
  },
  {
    id: 1,
    actor: 'model',
    actorLabel: 'Модель',
    title: 'Предлагает прочитать файл',
    summary:
      'Модель видит задачу и выбирает инструмент. Пока это только структурированный текст вызова — код ещё никто не запускал.',
    adds: [
      {
        kind: 'assistant',
        label: 'tool_call: read_file({"path":"src/sum.js"})',
        tokens: 35,
      },
    ],
    model: {
      kind: 'tool',
      thought: 'Нужно увидеть текущую реализацию sum, прежде чем что-то менять.',
      tool: 'read_file',
      args: '{"path": "src/sum.js"}',
    },
    harness: {
      kind: 'wait',
      title: 'Ждёт вызова инструмента',
      lines: [
        'Модель вернула tool_call.',
        'Харнес проверит права и выполнит его на следующем шаге.',
      ],
    },
  },
  {
    id: 2,
    actor: 'harness',
    actorLabel: 'Харнес',
    title: 'Читает файл в песочнице',
    summary:
      'Харнес проверяет, что инструмент разрешён, и выполняет чтение. Результат возвращается в контекст как новое сообщение.',
    adds: [
      {
        kind: 'result',
        label: 'tool: export function sum(a, b) { return a - b; }',
        tokens: 420,
      },
    ],
    model: { kind: 'idle' },
    harness: {
      kind: 'run',
      title: 'read_file("src/sum.js")',
      lines: [
        'permission: чтение внутри workspace ✓',
        'sandbox: только чтение ✓',
        '→ export function sum(a, b) {',
        '    return a - b;',
        '  }',
      ],
    },
  },
  {
    id: 3,
    actor: 'model',
    actorLabel: 'Модель',
    title: 'Предлагает исправление',
    summary:
      'Модель видит исходник и описывает точечный патч. Она не записывает файл сама — только предлагает вызов инструмента.',
    adds: [
      {
        kind: 'assistant',
        label: 'tool_call: edit_file({ path, old, new })',
        tokens: 90,
      },
    ],
    model: {
      kind: 'tool',
      thought: 'Вместо сложения возвращается разность. Заменю оператор.',
      tool: 'edit_file',
      args:
        '{\n  "path": "src/sum.js",\n  "old": "return a - b",\n  "new": "return a + b"\n}',
    },
    harness: {
      kind: 'wait',
      title: 'Ждёт подтверждения вызова',
      lines: [
        'Предложен патч из одной строки.',
        'Харнес проверит область записи и применит его.',
      ],
    },
  },
  {
    id: 4,
    actor: 'harness',
    actorLabel: 'Харнес',
    title: 'Применяет патч и запускает тесты',
    summary:
      'Харнес применяет изменение в рабочей копии, запускает тесты и добавляет отчёт в контекст. Если бы тест упал, цикл повторился бы с новым наблюдением.',
    adds: [
      { kind: 'result', label: 'tool: тесты — 3/3 passed', tokens: 60 },
    ],
    model: { kind: 'idle' },
    harness: {
      kind: 'result',
      title: 'edit_file + run_tests',
      lines: [
        'git apply: 1 файл изменён ✓',
        '$ npm test',
        'PASS src/sum.test.js',
        'Tests: 3 passed, 3 total ✓',
      ],
    },
  },
  {
    id: 5,
    actor: 'model',
    actorLabel: 'Модель',
    title: 'Формирует финальный ответ',
    summary:
      'Модель получила подтверждение тестов и пишет пользователю короткий итог. Цикл завершён — без изменения весов и без «запоминания» между запусками.',
    adds: [{ kind: 'assistant', label: 'Финальный ответ пользователю', tokens: 45 }],
    model: {
      kind: 'final',
      text: 'Готово: в sum(a, b) была перепутана операция. Исправил на a + b, все 3 теста проходят.',
    },
    harness: {
      kind: 'done',
      title: 'Цикл завершён',
      lines: [
        'HTTP/UI: ответ отправлен',
        'веса модели: не изменились',
        'история: осталась в этом контексте',
      ],
    },
  },
];

export type AnatomyZone = 'harness' | 'inference' | 'environment';

export interface AnatomyStep {
  id: number;
  tab: string;
  zone: AnatomyZone;
  zoneLabel: string;
  title: string;
  detail: string;
  snippet: string;
  metric?: string;
}

/** Восемь остановок одного запроса к агенту: от сборки контекста до ответа. */
export const ANATOMY_STEPS: readonly AnatomyStep[] = [
  {
    id: 0,
    tab: 'Контекст',
    zone: 'harness',
    zoneLabel: 'Харнес',
    title: 'Задача и сборка контекста',
    detail:
      'Пользователь просит: «Добавь в README раздел о кэшировании». Харнес собирает системные правила, схему инструментов, карту репозитория и запрос. Модель пока ничего не вычисляет.',
    snippet: 'system + tools + repo map + user\n≈ 2 300 токенов входа',
    metric: '≈ 2 300 токенов',
  },
  {
    id: 1,
    tab: 'Токены',
    zone: 'harness',
    zoneLabel: 'Харнес',
    title: 'Токенизация и шаблон чата',
    detail:
      'Харнес применяет chat template и токенизатор: сообщения превращаются в последовательность ID. Это ещё не инференс — только подготовка входа для модели.',
    snippet: '[role, content, …] → input_ids\n[128000, 4321, 9902, …]',
    metric: 'текст → ID',
  },
  {
    id: 2,
    tab: 'Prefill',
    zone: 'inference',
    zoneLabel: 'Инференс',
    title: 'Prefill и кэш префикса',
    detail:
      'Модель одним проходом обрабатывает все входные токены. Стабильное начало — система, инструменты, карта репозитория — уже есть в кэше префикса, поэтому пересчитывается только новый хвост. Для всей последовательности заполняется KV-кэш этого запуска.',
    snippet:
      'cached prefix → reuse (7 900 токенов)\nnew suffix → prefill\nKV cache ← K, V для всех слоёв',
    metric: 'TTFT',
  },
  {
    id: 3,
    tab: 'Слои',
    zone: 'inference',
    zoneLabel: 'Инференс',
    title: 'Слой за слоем: внимание и MLP',
    detail:
      'Каждый из L блоков обновляет векторы токенов: внимание смешивает информацию между токенами, MLP обрабатывает каждый вектор отдельно. После последнего слоя остаётся вектор последнего токена.',
    snippet:
      '× L: Attention → + residual → MLP → + residual\n→ final norm → hidden state',
    metric: 'L слоёв',
  },
  {
    id: 4,
    tab: 'Сэмплер',
    zone: 'inference',
    zoneLabel: 'Инференс',
    title: 'Сэмплер выбирает следующий токен',
    detail:
      'Логиты превращаются в вероятности, температура и top-p регулируют выбор. Модель сэмплирует токены, пока не сформирует структурированный вызов инструмента read_file("README.md"). Это ещё не выполнение — только предложение.',
    snippet:
      'logits → softmax(T, top-p) → sample\n→ tool_call: read_file({"path": "README.md"})',
    metric: '1 токен за шаг',
  },
  {
    id: 5,
    tab: 'Инструмент',
    zone: 'environment',
    zoneLabel: 'Среда',
    title: 'Харнес исполняет инструмент',
    detail:
      'Харнес проверяет разрешение, выполняет read_file в песочнице и добавляет результат в контекст как новое сообщение. Модель не касается файловой системы напрямую; её веса не меняются.',
    snippet:
      'harness → permission ✓ → read README.md\n→ tool result appended to context',
    metric: 'веса не меняются',
  },
  {
    id: 6,
    tab: 'Ещё проход',
    zone: 'inference',
    zoneLabel: 'Инференс',
    title: 'Второй проход с новым наблюдением',
    detail:
      'Теперь во входе появился результат инструмента. Кэш префикса всё ещё покрывает стабильное начало, prefill обрабатывает только добавленные токены. Модель предлагает edit_file — харнес снова выполнит его.',
    snippet:
      'cached prefix ✓ + new observation\n→ second prefill → next tool_call',
    metric: 'следующий цикл',
  },
  {
    id: 7,
    tab: 'Ответ',
    zone: 'environment',
    zoneLabel: 'Среда',
    title: 'Результат и финальный ответ',
    detail:
      'Харнес применяет правку, запускает проверки и возвращает результат в контекст. Модель пишет пользователю итог. Один запрос превратился в несколько вызовов инференса, а контекст и кэши связали шаги в единый цикл.',
    snippet:
      'apply patch → run checks → append result\n→ final assistant message',
    metric: 'цикл завершён',
  },
];
