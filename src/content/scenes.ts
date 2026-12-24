export type ActId = 'intro' | 'bricks' | 'language' | 'scale' | 'system';

export type SceneId =
  | 'start'
  | 'neuron'
  | 'learning'
  | 'tokens'
  | 'embeddings'
  | 'attention'
  | 'transformer'
  | 'sampling'
  | 'training'
  | 'scale'
  | 'inference'
  | 'context'
  | 'caching'
  | 'harness'
  | 'anatomy'
  | 'takeaways';

export interface ActMeta {
  id: ActId;
  index: string;
  eyebrow: string;
  title: string;
  blurb: string;
  tone: 'ink' | 'orange' | 'blue' | 'lime' | 'violet';
}

export interface SceneMeta {
  id: SceneId;
  number: string;
  act: ActId;
  navTitle: string;
  title: string;
  summary: string;
  minutes: number;
}

export const ACTS: readonly ActMeta[] = [
  {
    id: 'intro',
    index: '00',
    eyebrow: 'Вступление',
    title: 'Один сигнал',
    blurb: 'Зачем разбираться в устройстве LLM',
    tone: 'ink',
  },
  {
    id: 'bricks',
    index: 'I',
    eyebrow: 'Акт I',
    title: 'Кирпичи',
    blurb: 'Нейрон, функция, ошибка и обучение',
    tone: 'orange',
  },
  {
    id: 'language',
    index: 'II',
    eyebrow: 'Акт II',
    title: 'Язык',
    blurb: 'Токены, смысл, внимание и генерация',
    tone: 'blue',
  },
  {
    id: 'scale',
    index: 'III',
    eyebrow: 'Акт III',
    title: 'Масштаб',
    blurb: 'Обучение больших моделей, память и инференс',
    tone: 'lime',
  },
  {
    id: 'system',
    index: 'IV',
    eyebrow: 'Акт IV',
    title: 'Система',
    blurb: 'Контекст, кэши, харнес и агенты',
    tone: 'violet',
  },
];

export const SCENES: readonly SceneMeta[] = [
  {
    id: 'start',
    number: '01',
    act: 'intro',
    navTitle: 'Старт',
    title: 'От нейрона до LLM',
    summary:
      'Интерактивный маршрут от одной формулы до агента, который читает файлы, запускает тесты и возвращается с ответом.',
    minutes: 1,
  },
  {
    id: 'neuron',
    number: '02',
    act: 'bricks',
    navTitle: 'Нейрон',
    title: 'Один нейрон — одна маленькая формула',
    summary:
      'Взвешенная сумма, смещение и нелинейность. Именно из этих операций собрано всё остальное.',
    minutes: 2,
  },
  {
    id: 'learning',
    number: '03',
    act: 'bricks',
    navTitle: 'Обучение',
    title: 'Сеть учится на своих ошибках',
    summary:
      'Ошибка показывает направление. Градиентный спуск делает следующий шаг, и веса постепенно подстраиваются под данные.',
    minutes: 2,
  },
  {
    id: 'tokens',
    number: '04',
    act: 'language',
    navTitle: 'Токены',
    title: 'Модель видит не слова, а токены',
    summary:
      'Текст превращается в последовательность ID. Токен — не всегда слово: один русский словоформ может занять несколько токенов.',
    minutes: 2,
  },
  {
    id: 'embeddings',
    number: '05',
    act: 'language',
    navTitle: 'Смысл',
    title: 'Смысл превращается в координаты',
    summary:
      'Каждый токен получает вектор. Направления и расстояния в этом пространстве отражают сходство, выученное из данных.',
    minutes: 2,
  },
  {
    id: 'attention',
    number: '06',
    act: 'language',
    navTitle: 'Внимание',
    title: 'Внимание: кто на кого смотрит',
    summary:
      'Каждый токен задаёт вопрос и ищет релевантные ключи среди предыдущих. Так «она» находит «рыбу», а не только соседнее слово.',
    minutes: 2,
  },
  {
    id: 'transformer',
    number: '07',
    act: 'language',
    navTitle: 'Трансформер',
    title: 'Трансформер — стопка общих блоков',
    summary:
      'Внимание, MLP, остаточные связи и нормализация. Один и тот же блок повторяется десятки раз, постепенно уточняя представления.',
    minutes: 2,
  },
  {
    id: 'sampling',
    number: '08',
    act: 'language',
    navTitle: 'Генерация',
    title: 'Из логитов — в следующий токен',
    summary:
      'Модель не «пишет ответ целиком». Она оценивает вероятности следующего токена, выбирает один и повторяет цикл.',
    minutes: 2,
  },
  {
    id: 'training',
    number: '09',
    act: 'scale',
    navTitle: 'Обучение LLM',
    title: 'Как модель становится ассистентом',
    summary:
      'Претрейн учит продолжать текст. Инструкции и обратная связь по предпочтениям меняют поведение, но не заменяют базу знаний.',
    minutes: 2,
  },
  {
    id: 'scale',
    number: '10',
    act: 'scale',
    navTitle: 'Масштаб',
    title: 'Масштаб, MoE и цена памяти',
    summary:
      'Параметры, данные и вычисления растут вместе. Но не все параметры активны на каждом токене, а память зависит от точности хранения.',
    minutes: 2,
  },
  {
    id: 'inference',
    number: '11',
    act: 'scale',
    navTitle: 'Инференс',
    title: 'Инференс: один токен за раз',
    summary:
      'Сначала модель читает промпт целиком — prefill. Затем генерирует токены по одному — decode. Это разные режимы нагрузки.',
    minutes: 2,
  },
  {
    id: 'context',
    number: '12',
    act: 'system',
    navTitle: 'Контекст',
    title: 'Контекст — рабочая память на один запуск',
    summary:
      'В окно помещаются инструкции, история, документы, результаты инструментов и будущий ответ. Всё это имеет общий бюджет токенов.',
    minutes: 2,
  },
  {
    id: 'caching',
    number: '13',
    act: 'system',
    navTitle: 'Кэши',
    title: 'Два разных кэша — и не одна память',
    summary:
      'KV-кэш ускоряет генерацию внутри запуска, а кэш префикса переиспользует уже обработанные токены между запросами.',
    minutes: 2,
  },
  {
    id: 'harness',
    number: '14',
    act: 'system',
    navTitle: 'Харнес',
    title: 'Харнес превращает модель в агента',
    summary:
      'Модель только предлагает вызов инструмента. Харнес собирает контекст, исполняет код в среде, проверяет права и возвращает результат.',
    minutes: 3,
  },
  {
    id: 'anatomy',
    number: '15',
    act: 'system',
    navTitle: 'Анатомия',
    title: 'Анатомия одного ответа агента',
    summary:
      'Один запрос проходит через харнес, токенизатор, претрейн-инференс, KV-кэш, инструменты и снова возвращается в контекст.',
    minutes: 2,
  },
  {
    id: 'takeaways',
    number: '16',
    act: 'system',
    navTitle: 'Итоги',
    title: 'Что унести с собой',
    summary:
      'Четыре опоры для понимания LLM, разрушение популярных мифов и проверяемые источники — чтобы копать дальше.',
    minutes: 2,
  },
];

export const SCENE_COUNT = SCENES.length;

export function getSceneIndex(id: string | null | undefined): number {
  if (!id) return -1;
  return SCENES.findIndex((scene) => scene.id === id);
}

export function getSceneById(id: SceneId): SceneMeta {
  const scene = SCENES.find((item) => item.id === id);
  if (!scene) throw new Error(`Неизвестная сцена: ${id}`);
  return scene;
}

export function sceneHref(id: SceneId): string {
  return `#/${id}`;
}

/** Разбирает #/id или #/id?query. Неизвестный маршрут ведёт на титул. */
export function parseSceneHash(hash: string): number {
  const match = /^#\/([\w-]+)/.exec(hash);
  if (!match) return 0;
  return Math.max(0, getSceneIndex(match[1]));
}

export function adjacentSceneIndex(index: number, direction: -1 | 1): number {
  return Math.min(SCENES.length - 1, Math.max(0, index + direction));
}

export function getAct(actId: ActId): ActMeta {
  const act = ACTS.find((item) => item.id === actId);
  if (!act) throw new Error(`Неизвестный акт: ${actId}`);
  return act;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
  scene: SceneId;
  keywords?: string[];
}

export const GLOSSARY: readonly GlossaryEntry[] = [
  {
    term: 'Искусственный нейрон',
    definition:
      'Функция, которая умножает входы на веса, складывает результаты со смещением и применяет нелинейность. Очень упрощённая аналогия биологического нейрона.',
    scene: 'neuron',
    keywords: ['формула', 'перцептрон'],
  },
  {
    term: 'Вес',
    definition:
      'Число внутри модели, которое показывает, насколько сильно вход влияет на нейрон. Именно веса меняются во время обучения.',
    scene: 'neuron',
  },
  {
    term: 'Смещение',
    definition:
      'Добавочное число b в формуле нейрона. Сдвигает результат независимо от входов: даже при нулевых входах нейрон может быть активен.',
    scene: 'neuron',
    keywords: ['bias'],
  },
  {
    term: 'Функция активации',
    definition:
      'Нелинейное преобразование после взвешенной суммы: ReLU, GELU, SiLU, сигмоида. Без нелинейности сеть схлопнулась бы в одно линейное преобразование.',
    scene: 'neuron',
    keywords: ['relu', 'gelu', 'sigmoid'],
  },
  {
    term: 'Функция потерь',
    definition:
      'Число, которое измеряет, насколько предсказание модели отличается от правильного ответа. Обучение стремится уменьшить это число.',
    scene: 'learning',
    keywords: ['loss', 'mse', 'ошибка'],
  },
  {
    term: 'Градиент',
    definition:
      'Вектор частных производных функции потерь по параметрам. Он указывает направление самого быстрого роста ошибки, поэтому параметры двигают в противоположную сторону.',
    scene: 'learning',
    keywords: ['производная'],
  },
  {
    term: 'Обратное распространение',
    definition:
      'Алгоритм, который по цепному правилу распространяет ошибку от выхода к началу сети и вычисляет градиенты для всех слоёв.',
    scene: 'learning',
    keywords: ['backpropagation', 'backprop'],
  },
  {
    term: 'Токен',
    definition:
      'Единица текста, с которой работает модель: часть слова, слово, знак или байт. Контекст, стоимость и скорость считаются в токенах, а не в словах.',
    scene: 'tokens',
  },
  {
    term: 'Токенизатор',
    definition:
      'Алгоритм, который переводит строку в последовательность целых ID и обратно. У разных семейств моделей разные словари и правила разбиения.',
    scene: 'tokens',
    keywords: ['bpe', 'sentencepiece'],
  },
  {
    term: 'Эмбеддинг',
    definition:
      'Вектор чисел, которым представляется токен. Направления в пространстве эмбеддингов кодируют выученные статистические связи и сходство.',
    scene: 'embeddings',
    keywords: ['embedding', 'вектор'],
  },
  {
    term: 'Косинусная близость',
    definition:
      'Косинус угла между двумя векторами: от −1 до 1. Показывает, насколько направления похожи, независимо от длины векторов.',
    scene: 'embeddings',
    keywords: ['cosine'],
  },
  {
    term: 'Внимание',
    definition:
      'Механизм, который для каждого токена вычисляет оценки релевантности остальных токенов и собирает взвешенную сумму их значений.',
    scene: 'attention',
    keywords: ['attention', 'query', 'key', 'value'],
  },
  {
    term: 'Причинная маска',
    definition:
      'Запрет для токена смотреть на будущие позиции. Благодаря ей decoder-only модель при обучении не подсматривает следующий токен.',
    scene: 'attention',
    keywords: ['causal mask'],
  },
  {
    term: 'Трансформер',
    definition:
      'Архитектура из повторяющихся блоков самовнимания и полносвязной сети с остаточными связями. Основа современных языковых моделей.',
    scene: 'transformer',
    keywords: ['transformer', 'архитектура'],
  },
  {
    term: 'Остаточный поток',
    definition:
      'Общая «шина» векторов, к которой каждый блок добавляет свой вклад. Позволяет обучать глубокие стеки без исчезновения сигнала.',
    scene: 'transformer',
    keywords: ['residual stream', 'остаточная связь'],
  },
  {
    term: 'Логит',
    definition:
      'Сырое число, которое модель выдаёт для каждого токена словаря до нормировки. Больший логит означает более предпочтительный вариант.',
    scene: 'sampling',
    keywords: ['logit'],
  },
  {
    term: 'Softmax',
    definition:
      'Преобразование логитов в вероятности: экспонента каждого значения делится на сумму экспонент. Сумма результата равна единице.',
    scene: 'sampling',
    keywords: ['софтмакс'],
  },
  {
    term: 'Температура',
    definition:
      'Делитель логитов перед softmax. Низкая температура делает распределение острее и ответ стабильнее, высокая — разнообразнее.',
    scene: 'sampling',
    keywords: ['temperature'],
  },
  {
    term: 'Top-k',
    definition:
      'Отсечение всех токенов, кроме k самых вероятных, с последующей перенормировкой. Ограничивает хвост распределения.',
    scene: 'sampling',
    keywords: ['topk'],
  },
  {
    term: 'Top-p',
    definition:
      'Nucleus sampling: оставляет минимальный набор самых вероятных токенов с суммарной вероятностью не меньше p. Размер набора зависит от распределения.',
    scene: 'sampling',
    keywords: ['nucleus sampling', 'topp'],
  },
  {
    term: 'Претрейн',
    definition:
      'Основной этап обучения: предсказывать следующий токен на огромном корпусе. Даёт модели языковые закономерности и сжатую картину мира.',
    scene: 'training',
    keywords: ['pretraining', 'предобучение'],
  },
  {
    term: 'SFT',
    definition:
      'Supervised fine-tuning — обучение на размеченных примерах «инструкция → хороший ответ». Учит модель формату диалога и следованию инструкциям.',
    scene: 'training',
    keywords: ['fine-tuning', 'инструкции'],
  },
  {
    term: 'RLHF и выравнивание',
    definition:
      'Обучение на предпочтениях людей и/или моделей-критиков. Помогает сделать ответы полезнее и безопаснее; этика и ценности не возникают из ниоткуда.',
    scene: 'training',
    keywords: ['rlhf', 'dpo', 'выравнивание', 'alignment'],
  },
  {
    term: 'MoE',
    definition:
      'Mixture of Experts: слой содержит много экспертных подсетей, но для каждого токена активируется лишь несколько. Общее число параметров больше числа активных.',
    scene: 'scale',
    keywords: ['mixture of experts', 'эксперты'],
  },
  {
    term: 'Инференс',
    definition:
      'Запуск обученной модели для получения ответа. Веса при этом не изменяются: это вычисление прямого прохода, а не обучение.',
    scene: 'inference',
    keywords: ['inference', 'вывод'],
  },
  {
    term: 'Prefill',
    definition:
      'Первый этап инференса: модель обрабатывает весь входной контекст параллельно. Определяет время до первого токена, TTFT.',
    scene: 'inference',
    keywords: ['префилл'],
  },
  {
    term: 'Decode',
    definition:
      'Последовательная генерация новых токенов. На каждом шаге модель обрабатывает новый токен и обращается к KV-кэшу предыдущих.',
    scene: 'inference',
    keywords: ['декодирование'],
  },
  {
    term: 'TTFT',
    definition:
      'Time To First Token — время от запроса до первого токена ответа. Основную его часть обычно занимает prefill и ожидание в очереди.',
    scene: 'inference',
  },
  {
    term: 'Контекстное окно',
    definition:
      'Максимальное число токенов, которые модель может учитывать за один проход: инструкции, история, входные данные и генерируемый ответ.',
    scene: 'context',
    keywords: ['context window', 'окно контекста'],
  },
  {
    term: 'Контекстная инженерия',
    definition:
      'Практика отбора и упорядочивания того, что попадёт в контекст: инструкции, примеры, найденные фрагменты, история и результаты инструментов.',
    scene: 'context',
    keywords: ['context engineering'],
  },
  {
    term: 'KV-кэш',
    definition:
      'Сохранённые ключи и значения внимания для уже обработанных токенов. Позволяет не пересчитывать прошлое на каждом шаге decode, но занимает память.',
    scene: 'caching',
    keywords: ['kv cache', 'кэш ключей и значений'],
  },
  {
    term: 'Кэш префикса',
    definition:
      'Prompt caching: переиспользование вычисленных состояний для точного совпадающего начала запроса. Экономит prefill, но не является памятью модели о пользователе.',
    scene: 'caching',
    keywords: ['prompt caching', 'кэширование контекста', 'кэш контекста'],
  },
  {
    term: 'Харнес',
    definition:
      'Программная оболочка вокруг модели: собирает контекст, предоставляет инструменты, исполняет вызовы, проверяет разрешения, ведёт цикл и управляет бюджетом токенов.',
    scene: 'harness',
    keywords: ['harness', 'agent harness', 'обвязка'],
  },
  {
    term: 'Инструмент (tool)',
    definition:
      'Функция, которую харнес описывает модели с помощью имени и схемы аргументов. Модель лишь предлагает вызов; выполняет его и возвращает результат харнес.',
    scene: 'harness',
    keywords: ['tool', 'tool call', 'function calling'],
  },
  {
    term: 'MCP',
    definition:
      'Model Context Protocol — открытый протокол для подключения инструментов и источников данных к агентным приложениям через единый интерфейс.',
    scene: 'harness',
    keywords: ['model context protocol'],
  },
  {
    term: 'Компакция контекста',
    definition:
      'Сжатие длинной истории: пересказ старых шагов, удаление лишних результатов инструментов, перенос ключевых фактов в новое окно. Помогает агенту работать дольше.',
    scene: 'harness',
    keywords: ['compaction', 'сжатие контекста', 'суммаризация'],
  },
];

export interface Source {
  title: string;
  publisher: string;
  year: string;
  url: string;
  note: string;
}

export const SOURCES: readonly Source[] = [
  {
    title: 'Attention Is All You Need',
    publisher: 'Vaswani et al. · NeurIPS',
    year: '2017',
    url: 'https://arxiv.org/abs/1706.03762',
    note: 'Оригинальная статья о трансформере и механизме внимания.',
  },
  {
    title: 'Language Models are Few-Shot Learners',
    publisher: 'Brown et al. · OpenAI',
    year: '2020',
    url: 'https://arxiv.org/abs/2005.14165',
    note: 'GPT-3: масштаб, few-shot обучение и границы языковых моделей.',
  },
  {
    title: 'Training language models to follow instructions with human feedback',
    publisher: 'Ouyang et al. · OpenAI',
    year: '2022',
    url: 'https://arxiv.org/abs/2203.02155',
    note: 'InstructGPT: SFT и RLHF, превращающие базовую модель в ассистента.',
  },
  {
    title: 'DeepSeek-V3 Technical Report',
    publisher: 'DeepSeek-AI',
    year: '2024',
    url: 'https://arxiv.org/abs/2412.19437',
    note: 'Пример современной MoE-модели: 671 млрд параметров, 37 млрд активных на токен.',
  },
  {
    title: 'The Llama 3 Herd of Models',
    publisher: 'Meta AI',
    year: '2024',
    url: 'https://arxiv.org/abs/2407.21783',
    note: 'Открытые модели Llama 3, включая GQA и конфигурации KV-кэша.',
  },
  {
    title: 'Scaling Laws for Neural Language Models',
    publisher: 'Kaplan et al.',
    year: '2020',
    url: 'https://arxiv.org/abs/2001.08361',
    note: 'Эмпирические степенные зависимости качества от параметров, данных и вычислений.',
  },
  {
    title: 'Training Compute-Optimal Large Language Models',
    publisher: 'Hoffmann et al. · DeepMind',
    year: '2022',
    url: 'https://arxiv.org/abs/2203.15556',
    note: 'Chinchilla: параметры и данные важно масштабировать сбалансированно.',
  },
  {
    title: 'Efficient Memory Management for Large Language Model Serving with PagedAttention',
    publisher: 'Kwon et al. · vLLM',
    year: '2023',
    url: 'https://arxiv.org/abs/2309.06180',
    note: 'Как страничная организация памяти ускоряет обслуживание и экономит KV-кэш.',
  },
  {
    title: 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness',
    publisher: 'Dao et al.',
    year: '2022',
    url: 'https://arxiv.org/abs/2205.14135',
    note: 'Точное внимание без материализации всей матрицы — важный инженерный приём.',
  },
  {
    title: 'Prompt caching',
    publisher: 'Anthropic · Claude Docs',
    year: '2026',
    url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching',
    note: 'Автоматическое кэширование и явные точки cache_control, TTL и стоимость.',
  },
  {
    title: 'Prompt caching',
    publisher: 'OpenAI · API Docs',
    year: '2026',
    url: 'https://developers.openai.com/api/docs/guides/prompt-caching',
    note: 'Автоматическое переиспользование совпадающих префиксов промпта.',
  },
  {
    title: 'Effective context engineering for AI agents',
    publisher: 'Anthropic · Engineering',
    year: '2025',
    url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
    note: 'Почему контекст — ограниченный ресурс и как агенты управляют им во времени.',
  },
  {
    title: 'Building effective agents',
    publisher: 'Anthropic · Engineering',
    year: '2024',
    url: 'https://www.anthropic.com/research/building-effective-agents',
    note: 'Простые и составные агентные паттерны: цикл, инструменты, обратная связь среды.',
  },
  {
    title: 'Model Context Protocol: Introduction',
    publisher: 'MCP',
    year: '2026',
    url: 'https://modelcontextprotocol.io/docs/getting-started/intro',
    note: 'Открытый стандарт подключения инструментов и данных к LLM-приложениям.',
  },
  {
    title: 'Are Emergent Abilities of Large Language Models a Mirage?',
    publisher: 'Schaeffer et al. · NeurIPS',
    year: '2023',
    url: 'https://arxiv.org/abs/2304.15004',
    note: 'Критика «внезапных способностей»: часть эффектов зависит от выбранной метрики.',
  },
];
