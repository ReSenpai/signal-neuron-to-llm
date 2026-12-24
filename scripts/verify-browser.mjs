import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, mkdirSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SHOTS = path.join(ROOT, 'docs', 'screenshots');
mkdirSync(SHOTS, { recursive: true });

const SCENES = [
  ['start', 'Старт'],
  ['neuron', 'Нейрон'],
  ['learning', 'Обучение'],
  ['tokens', 'Токены'],
  ['embeddings', 'Смысл'],
  ['attention', 'Внимание'],
  ['transformer', 'Трансформер'],
  ['sampling', 'Генерация'],
  ['training', 'Обучение LLM'],
  ['scale', 'Масштаб'],
  ['inference', 'Инференс'],
  ['context', 'Контекст'],
  ['caching', 'Кэши'],
  ['harness', 'Харнес'],
  ['anatomy', 'Анатомия'],
  ['takeaways', 'Итоги'],
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.json': 'application/json; charset=utf-8',
};

async function startStaticServer() {
  const server = createServer(async (request, response) => {
    try {
      const requestUrl = new URL(request.url ?? '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(requestUrl.pathname);
      if (pathname === '/') pathname = '/index.html';
      const filePath = path.resolve(DIST, `.${pathname}`);
      if (!filePath.startsWith(DIST + path.sep) && filePath !== path.join(DIST, 'index.html')) {
        response.writeHead(403).end('Forbidden');
        return;
      }
      const info = await stat(filePath);
      if (!info.isFile()) throw new Error('not a file');
      const body = await readFile(filePath);
      response.writeHead(200, {
        'Content-Type': MIME[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      response.end(body);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  return {
    server,
    base: `http://127.0.0.1:${address.port}/`,
  };
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) {
    throw new Error(
      'Не найден Chrome/Edge. Укажите путь в переменной CHROME_PATH или установите браузер.',
    );
  }
  return found;
}

function attachErrorCollectors(page, label, errors) {
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${label}: console: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`${label}: pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    errors.push(`${label}: requestfailed: ${request.url()} ${request.failure()?.errorText ?? ''}`);
  });
}

async function show(page, id, label) {
  if (!page.url().startsWith('http')) {
    await page.goto(baseUrl, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
  }
  await page.evaluate((sceneId) => {
    window.location.hash = `#/${sceneId}`;
  }, id);
  await page.waitForFunction(
    (sceneId) => document.querySelector('.app')?.getAttribute('data-scene') === sceneId,
    id,
    { timeout: 7000 },
  );
  await page.waitForFunction(
    (expected) => document.title.includes(expected),
    label,
    { timeout: 7000 },
  );
  if (id === 'tokens') {
    await page.waitForFunction(
      () =>
        document
          .querySelector('[aria-label="Количество токенов"]')
          ?.getAttribute('data-value') === '10',
      null,
      { timeout: 15000 },
    );
  }
  await page.waitForTimeout(120);
}

async function setRange(page, name, value) {
  const slider = page.getByRole('slider', { name });
  await slider.evaluate((element, nextValue) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(element, String(nextValue));
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
  await page.waitForTimeout(80);
}

async function dataValue(locator) {
  return Number(await locator.getAttribute('data-value'));
}

async function layoutReport(page) {
  return page.evaluate(() => {
    const scroller = document.querySelector('.scene-scroll');
    const panel = document.querySelector('.viz-panel');
    const topbarInner = document.querySelector('.topbar-inner');
    const title = document.querySelector('h1');
    const panelOverflow = panel ? panel.scrollWidth - panel.clientWidth : 0;
    const badElements = [];
    if (panel) {
      for (const element of panel.querySelectorAll('*')) {
        const style = getComputedStyle(element);
        if (
          ['auto', 'scroll'].includes(style.overflowX) &&
          element.scrollWidth > element.clientWidth + 2
        ) {
          badElements.push(`${element.className || element.tagName}: +${element.scrollWidth - element.clientWidth}`);
        }
      }
    }
    return {
      title: title?.textContent?.trim() ?? '',
      docOverflowX: document.documentElement.scrollWidth - window.innerWidth,
      topbarOverflowX: topbarInner
        ? topbarInner.scrollWidth - topbarInner.clientWidth
        : 0,
      panelOverflowX: panelOverflow,
      vertical: scroller ? scroller.scrollHeight - scroller.clientHeight : 0,
      scene: document.querySelector('.app')?.getAttribute('data-scene'),
      badElements,
    };
  });
}

const useExternal = Boolean(process.env.SIGNAL_URL);
const local = useExternal ? null : await startStaticServer();
const baseUrl = useExternal ? process.env.SIGNAL_URL : local.base;
const browser = await chromium.launch({
  executablePath: findChrome(),
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const errors = [];
const desktopFit = {};
const mobileFit = {};

try {
  // ───────────── Desktop: обзор всех сцен и сквозные взаимодействия ─────────────

  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: 'ru-RU',
  });
  const page = await desktop.newPage();
  attachErrorCollectors(page, 'desktop', errors);
  await page.goto(baseUrl, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  assert.equal(await page.title(), '01 / 16 · Старт — СИГНАЛ');
  assert.match(
    (await page.locator('h1').innerText()).replace(/\s+/g, ' '),
    /От одного нейрона до LLM/i,
  );

  // Тёмная тема включена по умолчанию; переключатель сохраняет выбор.
  assert.equal(
    await page.evaluate(() => document.documentElement.dataset.theme),
    'dark',
  );
  assert.equal(
    await page.locator('meta[name="theme-color"]').getAttribute('content'),
    '#0b100d',
  );
  const darkBackground = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  await page.getByRole('button', { name: /Переключить на светлую тему/i }).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
  assert.equal(
    await page.evaluate(() => window.localStorage.getItem('signal-theme')),
    'light',
  );
  const lightBackground = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  assert.notEqual(lightBackground, darkBackground, 'тема не изменила фон страницы');
  assert.equal(
    await page.locator('meta[name="theme-color"]').getAttribute('content'),
    '#f2eee3',
  );
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-start-light.png'),
    animations: 'disabled',
  });
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
  await page.getByRole('button', { name: /Переключить на тёмную тему/i }).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  assert.equal(
    await page.evaluate(() => window.localStorage.getItem('signal-theme')),
    'dark',
  );

  for (const [id, navTitle] of SCENES) {
    await show(page, id, navTitle);
    const report = await layoutReport(page);
    desktopFit[id] = {
      vertical: report.vertical,
      panelOverflowX: report.panelOverflowX,
      docOverflowX: report.docOverflowX,
      topbarOverflowX: report.topbarOverflowX,
    };
    assert.equal(report.scene, id, `desktop: открыта не та сцена ${id}`);
    assert.ok(report.title.length > 7, `desktop: пустой заголовок сцены ${id}`);
    assert.ok(report.docOverflowX <= 1, `desktop: горизонтальная прокрутка на ${id}`);
    assert.ok(report.panelOverflowX <= 1, `desktop: панель шире сцены на ${id}`);
    assert.ok(report.topbarOverflowX <= 1, `desktop: шапка не помещается на ${id}`);
    assert.ok(report.vertical <= 1, `desktop 1440×900: сцена ${id} не помещается по высоте (+${report.vertical}px)`);
    await page.screenshot({
      path: path.join(SHOTS, `desktop-${id}.png`),
      animations: 'disabled',
    });
  }

  // Нейрон: живой пересчёт и ReLU.
  await show(page, 'neuron', 'Нейрон');
  const neuronOut = page.locator('output[aria-label="Выход нейрона"]');
  assert.ok(Math.abs((await dataValue(neuronOut)) - 0.7503) < 0.01);
  await setRange(page, /вход x₁/i, -2);
  assert.ok((await dataValue(neuronOut)) < 0.2, 'нейрон: вход не изменил выход');
  await page.getByRole('button', { name: 'ReLU', exact: true }).click();
  assert.equal(await dataValue(neuronOut), 0, 'нейрон: ReLU должен обнулить отрицательный z');

  // Обучение: шаг уменьшает MSE.
  await show(page, 'learning', 'Обучение');
  const loss = page.locator('output[aria-label="Ошибка MSE"]');
  const lossBefore = await dataValue(loss);
  await page.getByRole('button', { name: 'Шаг обучения', exact: true }).click();
  const lossAfter = await dataValue(loss);
  assert.ok(lossAfter < lossBefore, 'обучение: MSE не уменьшилась после шага');

  // Токены: настоящий BPE и пользовательский ввод.
  await show(page, 'tokens', 'Токены');
  const tokenCount = page.locator('output[aria-label="Количество токенов"]');
  assert.equal(await tokenCount.getAttribute('data-value'), '10');
  await page.getByLabel('Текст для токенизации').fill('Привет, мир! 42');
  await page.waitForFunction(
    () =>
      document
        .querySelector('output[aria-label="Количество токенов"]')
        ?.getAttribute('data-value') !== '10',
    null,
    { timeout: 10000 },
  );
  assert.ok((await dataValue(tokenCount)) > 2, 'токены: пользовательская строка не пересчитана');
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-tokens-custom.png'),
    animations: 'disabled',
  });

  // Эмбеддинги: переключение аналогии и выбор слова.
  await show(page, 'embeddings', 'Смысл');
  await page.getByRole('button', { name: 'География', exact: true }).click();
  assert.match(
    await page.locator('output[aria-label="Результат аналогии"]').innerText(),
    /Москва/i,
  );
  await page.getByRole('button', { name: 'кот', exact: true }).click();
  await page.getByRole('heading', { name: 'Ближайшие к «кот»' }).waitFor();

  // Внимание: выбор запроса меняет главный источник.
  await show(page, 'attention', 'Внимание');
  assert.match(
    await page.locator('output[aria-label="Главный источник внимания"]').innerText(),
    /рыбу/i,
  );
  await page.getByRole('button', { name: 'Кот', exact: true }).click();
  assert.match(
    await page.locator('output[aria-label="Главный источник внимания"]').innerText(),
    /Кот/i,
  );
  assert.equal(
    Number(
      await page.locator('output[aria-label="Доля главного источника"]').getAttribute('data-value'),
    ),
    100,
  );

  // Трансформер: клик по этапу и следующий этап.
  await show(page, 'transformer', 'Трансформер');
  const stageStatus = page.getByRole('status', { name: 'Текущий этап' });
  await page.getByRole('button', { name: 'MLP', exact: true }).click();
  assert.match(await stageStatus.innerText(), /MLP/i);
  await page.getByRole('button', { name: /Следующий этап/i }).click();
  assert.match(await stageStatus.innerText(), /Сложить/i);

  // Сэмплер: вероятность меняется, сэмпл добавляется.
  await show(page, 'sampling', 'Генерация');
  const paris = page.locator('output[aria-label="Вероятность Paris"]');
  const parisBefore = await dataValue(paris);
  await setRange(page, /Температура T/i, 2);
  assert.ok((await dataValue(paris)) < parisBefore, 'сэмплер: температура не изменила распределение');
  await setRange(page, /Top-k/i, 1);
  assert.ok(Math.abs((await dataValue(paris)) - 1) < 0.0001);
  await page.getByRole('button', { name: /Сэмплировать токен/i }).click();
  assert.equal(await page.getByRole('list', { name: 'Ваши сэмплы' }).getByRole('listitem').count(), 1);
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-sampling-sampled.png'),
    animations: 'disabled',
  });

  // Обучение LLM: этапы.
  await show(page, 'training', 'Обучение LLM');
  const trainingStatus = page.getByRole('status', { name: 'Этап обучения' });
  await page.getByRole('button', { name: 'SFT', exact: true }).click();
  assert.match(await trainingStatus.innerText(), /SFT/i);
  await page.getByRole('button', { name: /Следующий этап/i }).click();
  assert.match(await trainingStatus.innerText(), /Предпочтения/i);

  // Масштаб: память весов.
  await show(page, 'scale', 'Масштаб');
  const memory = page.locator('output[aria-label="Память весов"]');
  assert.ok(Math.abs((await dataValue(memory)) - 140) < 0.01);
  await page.getByRole('button', { name: '4 бита', exact: true }).click();
  assert.ok(Math.abs((await dataValue(memory)) - 35) < 0.01);
  await page.getByRole('button', { name: '7 млрд', exact: true }).click();
  assert.ok(Math.abs((await dataValue(memory)) - 3.5) < 0.01);

  // Инференс: prefill → decode.
  await show(page, 'inference', 'Инференс');
  const inferenceStatus = page.getByLabel('Состояние инференса');
  await page.getByRole('button', { name: 'Выполнить prefill', exact: true }).click();
  assert.match(await inferenceStatus.innerText(), /Prefill завершён/i);
  const generated = page.locator('output[aria-label="Сгенерировано токенов"]');
  await page.getByRole('button', { name: /Сгенерировать токен/i }).click();
  await page.getByRole('button', { name: /Сгенерировать токен/i }).click();
  assert.equal(await dataValue(generated), 2);
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-inference-decoding.png'),
    animations: 'disabled',
  });

  // Контекст: переполнение и исправление состава.
  await show(page, 'context', 'Контекст');
  await page.getByRole('button', { name: /^Окно 8\s*000 токенов/i }).click();
  assert.match(await page.getByLabel('Статус контекста').innerText(), /не помещается/i);
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-context-overflow.png'),
    animations: 'disabled',
  });
  await page.getByText('Фрагменты файлов', { exact: true }).click();
  await page.getByText('Результаты тестов и логов', { exact: true }).click();
  assert.equal(
    await page.getByRole('checkbox', { name: /Фрагменты файлов/i }).isChecked(),
    false,
  );
  assert.equal(await dataValue(page.locator('output[aria-label="Занято токенов"]')), 7450);
  assert.match(await page.getByLabel('Статус контекста').innerText(), /помещается/i);

  // Кэши: KV-кэш, GQA/MHA и хрупкость префикса.
  await show(page, 'caching', 'Кэши');
  const kvTotal = page.locator('output[aria-label="Размер KV-кэша"]');
  assert.ok(Math.abs((await dataValue(kvTotal)) - 1.073741824) < 0.0001);
  await page.getByRole('button', { name: /MHA/i }).click();
  assert.ok(Math.abs((await dataValue(kvTotal)) - 4.294967296) < 0.0001);
  await page.getByRole('button', { name: /Кэш префикса/i }).click();
  const hit = page.locator('output[aria-label="Совпало токенов префикса"]');
  assert.equal(await dataValue(hit), 7900);
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-caching-prefix.png'),
    animations: 'disabled',
  });
  await page
    .getByText('Добавить метку времени в начало системного промпта', { exact: true })
    .click();
  assert.equal(
    await page.getByRole('checkbox', { name: /метку времени/i }).isChecked(),
    true,
  );
  assert.equal(await dataValue(hit), 0);
  assert.match(await page.getByLabel('Статус кэша префикса').innerText(), /не сработал/i);
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-caching-broken.png'),
    animations: 'disabled',
  });

  // Харнес: шаги, tool call, результат в контексте.
  await show(page, 'harness', 'Харнес');
  const agentStep = page.locator('output[aria-label="Шаг агента"]');
  await page.getByRole('button', { name: /Следующий шаг/i }).click();
  assert.match(await agentStep.innerText(), /2 \/ 6/);
  assert.ok((await page.getByText(/read_file/).count()) > 0);
  await page.getByRole('button', { name: /Следующий шаг/i }).click();
  assert.match(await agentStep.innerText(), /3 \/ 6/);
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-harness-step3.png'),
    animations: 'disabled',
  });
  await page.getByRole('button', { name: 'Сначала', exact: true }).click();
  assert.match(await agentStep.innerText(), /1 \/ 6/);

  // Анатомия: прыжок к сэмплеру и следующий шаг.
  await show(page, 'anatomy', 'Анатомия');
  await page.getByRole('button', { name: /Шаг 5: Сэмплер/i }).click();
  await page.getByRole('heading', { name: /Сэмплер выбирает следующий токен/i }).waitFor();
  await page.getByRole('button', { name: /Следующий шаг/i }).click();
  await page.getByRole('heading', { name: /Харнес исполняет инструмент/i }).waitFor();

  // Финал: миф, источники, глоссарий.
  await show(page, 'takeaways', 'Итоги');
  const myth = page.getByRole('button', { name: /хранит ответы в базе данных/i });
  assert.equal(await myth.getAttribute('aria-expanded'), 'false');
  await myth.click();
  assert.equal(await myth.getAttribute('aria-expanded'), 'true');
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-takeaways-myth.png'),
    animations: 'disabled',
  });
  await page.getByRole('button', { name: /Открыть источники/i }).click();
  let dialog = page.getByRole('dialog', { name: 'Шпаргалка' });
  await dialog.waitFor();
  assert.equal(
    await dialog.getByRole('tab', { name: /Источники/i }).getAttribute('aria-selected'),
    'true',
  );
  assert.ok(await dialog.getByRole('link', { name: /Attention Is All You Need/i }).isVisible());
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-sources.png'),
    animations: 'disabled',
  });
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  await page.getByRole('button', { name: /Шпаргалка: термины и источники/i }).click();
  dialog = page.getByRole('dialog', { name: 'Шпаргалка' });
  await dialog.getByRole('searchbox', { name: /Поиск по глоссарию/i }).fill('KV-кэш');
  assert.ok(await dialog.getByText('KV-кэш', { exact: true }).isVisible());
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-glossary.png'),
    animations: 'disabled',
  });
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });

  // Навигация: обзор, клавиатура, глубокие ссылки.
  await page.getByRole('button', { name: /Все сцены: открыть обзор/i }).click();
  dialog = page.getByRole('dialog', { name: /Карта презентации/i });
  await dialog.waitFor();
  await page.screenshot({
    path: path.join(SHOTS, 'desktop-overview.png'),
    animations: 'disabled',
  });
  await dialog.getByRole('button', { name: /Токены/i }).click();
  await page.waitForFunction(() => document.querySelector('.app')?.getAttribute('data-scene') === 'tokens');
  assert.equal(await page.getByRole('dialog').count(), 0);
  assert.equal(await page.evaluate(() => location.hash), '#/tokens');
  await page.keyboard.press('Home');
  await page.waitForFunction(() => document.querySelector('.app')?.getAttribute('data-scene') === 'start');
  await page.keyboard.press('End');
  await page.waitForFunction(() => document.querySelector('.app')?.getAttribute('data-scene') === 'takeaways');
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => document.querySelector('.app')?.getAttribute('data-scene') === 'anatomy');
  await page.getByRole('button', { name: 'Начать с нуля', exact: true }).count();
  await page.keyboard.press('Home');
  await page.waitForFunction(() => document.querySelector('.app')?.getAttribute('data-scene') === 'start');
  await page.getByRole('button', { name: 'Начать с нуля', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('.app')?.getAttribute('data-scene') === 'neuron');

  // Клавиши не должны листать сцену, когда фокус на ползунке.
  const neuronSlider = page.getByRole('slider', { name: /вход x₁/i });
  await neuronSlider.focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(
    await page.evaluate(() => document.querySelector('.app')?.getAttribute('data-scene')),
    'neuron',
  );
  await desktop.close();

  // ───────────── Mobile 390×844: все сцены, панели, модальные окна ─────────────

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    locale: 'ru-RU',
    isMobile: true,
    hasTouch: true,
  });
  const mpage = await mobile.newPage();
  attachErrorCollectors(mpage, 'mobile', errors);
  await mpage.goto(baseUrl, { waitUntil: 'load' });
  await mpage.evaluate(() => document.fonts.ready);
  assert.equal(
    await mpage.evaluate(() => document.documentElement.dataset.theme),
    'dark',
  );

  for (const [id, navTitle] of SCENES) {
    await show(mpage, id, navTitle);
    const report = await layoutReport(mpage);
    mobileFit[id] = {
      panelOverflowX: report.panelOverflowX,
      docOverflowX: report.docOverflowX,
      topbarOverflowX: report.topbarOverflowX,
      vertical: report.vertical,
      scrollContainers: report.badElements,
    };
    assert.equal(report.scene, id, `mobile: открыта не та сцена ${id}`);
    assert.ok(report.docOverflowX <= 1, `mobile: горизонтальная прокрутка на ${id}`);
    assert.ok(report.panelOverflowX <= 1, `mobile: панель шире экрана на ${id}`);
    assert.ok(report.topbarOverflowX <= 1, `mobile: шапка не помещается на ${id}`);
    await mpage.screenshot({
      path: path.join(SHOTS, `mobile-${id}.png`),
      animations: 'disabled',
    });
    if (id === 'start') {
      await mpage.locator('.hero-board').first().screenshot({
        path: path.join(SHOTS, 'mobile-start-board.png'),
        animations: 'disabled',
      });
    } else {
      await mpage.locator('.viz-panel').first().screenshot({
        path: path.join(SHOTS, `mobile-${id}-panel.png`),
        animations: 'disabled',
      });
    }
    // Возвращаем сцену к началу после снимка панели.
    await mpage.evaluate(() => {
      const scroller = document.querySelector('.scene-scroll');
      if (scroller) scroller.scrollTop = 0;
    });
  }

  await show(mpage, 'neuron', 'Нейрон');
  await setRange(mpage, /вход x₁/i, -2);
  await mpage.getByRole('button', { name: 'ReLU', exact: true }).click();
  assert.equal(await dataValue(mpage.locator('output[aria-label="Выход нейрона"]')), 0);

  await show(mpage, 'start', 'Старт');
  await mpage.getByRole('button', { name: /Переключить на светлую тему/i }).click();
  await mpage.waitForFunction(() => document.documentElement.dataset.theme === 'light');
  await mpage.screenshot({
    path: path.join(SHOTS, 'mobile-start-light.png'),
    animations: 'disabled',
  });
  await mpage.getByRole('button', { name: /Переключить на тёмную тему/i }).click();
  await mpage.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  await mpage.getByRole('button', { name: /Все сцены: открыть обзор/i }).click();
  await mpage.getByRole('dialog', { name: /Карта презентации/i }).waitFor();
  await mpage.screenshot({
    path: path.join(SHOTS, 'mobile-overview.png'),
    animations: 'disabled',
  });
  await mpage.getByRole('button', { name: 'Закрыть обзор', exact: true }).click();
  await mpage.getByRole('button', { name: /Шпаргалка: термины и источники/i }).click();
  await mpage.getByRole('dialog', { name: 'Шпаргалка' }).waitFor();
  await mpage.screenshot({
    path: path.join(SHOTS, 'mobile-glossary.png'),
    animations: 'disabled',
  });
  await mpage.keyboard.press('Escape');
  await mobile.close();

  // ───────────── Планшет 768×1024 и ноутбук 1366×768: переполнения ─────────────

  const viewportChecks = {};
  for (const [name, viewport] of [
    ['tablet-768', { width: 768, height: 1024 }],
    ['laptop-1366', { width: 1366, height: 768 }],
  ]) {
    const context = await browser.newContext({ viewport, locale: 'ru-RU' });
    const checkPage = await context.newPage();
    attachErrorCollectors(checkPage, name, errors);
    await checkPage.goto(baseUrl, { waitUntil: 'load' });
    await checkPage.evaluate(() => document.fonts.ready);
    viewportChecks[name] = {};
    for (const [id, navTitle] of SCENES) {
      await show(checkPage, id, navTitle);
      const report = await layoutReport(checkPage);
      viewportChecks[name][id] = {
        vertical: report.vertical,
        panelOverflowX: report.panelOverflowX,
        docOverflowX: report.docOverflowX,
        topbarOverflowX: report.topbarOverflowX,
      };
      assert.ok(report.docOverflowX <= 1, `${name}: горизонтальная прокрутка на ${id}`);
      assert.ok(report.panelOverflowX <= 1, `${name}: панель шире экрана на ${id}`);
      assert.ok(report.topbarOverflowX <= 1, `${name}: шапка не помещается на ${id}`);
    }
    await context.close();
  }

  assert.deepEqual(errors, [], `Ошибки браузера: ${JSON.stringify(errors, null, 2)}`);

  const summary = {
    checked: {
      theme: 'тёмная тема по умолчанию; переключение на светлую, сохранение после reload и возврат',
      desktop: '1440×900: 16 сцен, все ключевые взаимодействия, обзор, глоссарий, источники',
      mobile: '390×844: 16 сцен, панели, сенсорные взаимодействия, тема и модальные окна',
      tablet: '768×1024: 16 сцен без горизонтального переполнения',
      laptop: '1366×768: 16 сцен без горизонтального переполнения',
    },
    desktopFit,
    mobileFit,
    viewportChecks,
    consoleErrors: errors.length,
    screenshotsDir: 'docs/screenshots',
  };
  console.log(JSON.stringify(summary, null, 2));
} finally {
  await browser.close();
  if (local) {
    await new Promise((resolve) => local.server.close(resolve));
  }
}
