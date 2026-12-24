import { describe, expect, it } from 'vitest';
import {
  ACTS,
  GLOSSARY,
  SCENES,
  SOURCES,
  adjacentSceneIndex,
  getSceneById,
  getSceneIndex,
  parseSceneHash,
  sceneHref,
} from '../src/content/scenes';

describe('карта презентации', () => {
  it('содержит 16 сцен в задуманном порядке и с уникальными ID', () => {
    expect(SCENES.map((scene) => scene.id)).toEqual([
      'start',
      'neuron',
      'learning',
      'tokens',
      'embeddings',
      'attention',
      'transformer',
      'sampling',
      'training',
      'scale',
      'inference',
      'context',
      'caching',
      'harness',
      'anatomy',
      'takeaways',
    ]);
    expect(new Set(SCENES.map((scene) => scene.id)).size).toBe(16);
    expect(new Set(SCENES.map((scene) => scene.title)).size).toBe(16);
    expect(SCENES.map((scene) => scene.number)).toEqual(
      Array.from({ length: 16 }, (_, index) => String(index + 1).padStart(2, '0')),
    );
    expect(SCENES.every((scene) => scene.title.length > 8)).toBe(true);
    expect(SCENES.every((scene) => scene.summary.length > 25)).toBe(true);
  });

  it('раскладывает сцены по пяти разделам: вступление и четыре акта', () => {
    expect(ACTS.map((act) => act.id)).toEqual([
      'intro',
      'bricks',
      'language',
      'scale',
      'system',
    ]);
    expect(SCENES.map((scene) => scene.act)).toEqual([
      'intro',
      'bricks',
      'bricks',
      'language',
      'language',
      'language',
      'language',
      'language',
      'scale',
      'scale',
      'scale',
      'system',
      'system',
      'system',
      'system',
      'system',
    ]);
    const actIds = new Set(ACTS.map((act) => act.id));
    expect(SCENES.every((scene) => actIds.has(scene.act))).toBe(true);
  });

  it('разбирает hash-маршруты и безопасно возвращает первую сцену', () => {
    expect(sceneHref('attention')).toBe('#/attention');
    expect(parseSceneHash('#/attention')).toBe(5);
    expect(parseSceneHash('#/tokens?from=overview')).toBe(3);
    expect(parseSceneHash('')).toBe(0);
    expect(parseSceneHash('#/unknown')).toBe(0);
    expect(getSceneIndex('context')).toBe(11);
    expect(getSceneIndex('missing')).toBe(-1);
    expect(getSceneById('scale').number).toBe('10');
  });

  it('не выходит за границы презентации при перелистывании', () => {
    expect(adjacentSceneIndex(0, -1)).toBe(0);
    expect(adjacentSceneIndex(0, 1)).toBe(1);
    expect(adjacentSceneIndex(15, 1)).toBe(15);
    expect(adjacentSceneIndex(15, -1)).toBe(14);
    expect(adjacentSceneIndex(5, 1)).toBe(6);
  });
});

describe('глоссарий и источники', () => {
  it('содержит не меньше 24 объяснённых терминов со ссылками на сцены', () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(24);
    expect(new Set(GLOSSARY.map((entry) => entry.term)).size).toBe(GLOSSARY.length);
    const sceneIds = new Set(SCENES.map((scene) => scene.id));
    for (const entry of GLOSSARY) {
      expect(entry.definition.length).toBeGreaterThan(25);
      expect(sceneIds.has(entry.scene)).toBe(true);
    }
  });

  it('содержит не меньше 12 первоисточников только по https', () => {
    expect(SOURCES.length).toBeGreaterThanOrEqual(12);
    expect(new Set(SOURCES.map((source) => source.url)).size).toBe(SOURCES.length);
    for (const source of SOURCES) {
      expect(source.url.startsWith('https://')).toBe(true);
      expect(source.title.length).toBeGreaterThan(8);
      expect(source.note.length).toBeGreaterThan(20);
    }
    expect(SOURCES.some((source) => source.url.includes('1706.03762'))).toBe(true);
    expect(SOURCES.some((source) => source.url.includes('prompt-caching'))).toBe(true);
    expect(SOURCES.some((source) => source.url.includes('modelcontextprotocol'))).toBe(true);
  });
});

