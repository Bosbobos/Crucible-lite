import {describe, it} from 'node:test';
import assert from 'node:assert/strict';

import {classifyAttempt, isSolved} from '../attemptOutcome.ts';
import {displayReason, sections, skillLabels} from '../studyLabels.ts';
import {
  atlasDisciplines,
  findAtlasLocation,
  isDigestMaterial,
  isDisciplineInTrack,
  isProblemInTrack,
  isSideQuestId,
  isTopicInTrack,
  nextOrderedMaterial,
  requestAtlasBeacon,
  sortMaterials,
  sortProblems,
  takeAtlasBeacon,
} from '../LibraryAtlasModel.ts';
import {
  hasNoteComment,
  locateTopicInAtlas,
  notesForMaterial,
  pluralHighlights,
  pluralNotes,
  resolveNoteChapterIndex,
  sortChapterNotes,
} from '../TheoryNotesModel.ts';
import {
  READER_FONTS,
  readFontFamily,
  readerFontStack,
  writeFontFamily,
} from '../readingProgress.ts';

describe('attemptOutcome', () => {
  it('classifies clean independent attempt as win', () => {
    const out = classifyAttempt({verdicts: ['correct', 'independent'], effective_support: 'closed_book'});
    assert.equal(out.kind, 'win');
    assert.equal(out.label, 'Верно');
    assert.equal(isSolved({verdicts: ['correct'], effective_support: 'closed_book'}), true);
  });

  it('classifies minor_gap or assisted support without solution as solid', () => {
    assert.equal(classifyAttempt({verdicts: ['minor_gap'], effective_support: 'closed_book'}).kind, 'solid');
    assert.equal(classifyAttempt({verdicts: ['correct', 'minor_gap'], effective_support: 'with_hint'}).label, 'С подсказкой');
    assert.equal(classifyAttempt({verdicts: ['correct', 'minor_gap'], effective_support: 'with_theory'}).label, 'С теорией');
    assert.equal(isSolved({verdicts: ['minor_gap'], effective_support: 'with_hint'}), true);
  });

  it('classifies saw_solution with positive verdicts as partial, without positive as reviewed', () => {
    assert.equal(classifyAttempt({verdicts: ['correct'], effective_support: 'saw_solution'}).kind, 'partial');
    assert.equal(classifyAttempt({verdicts: ['incorrect'], effective_support: 'saw_solution'}).kind, 'reviewed');
    assert.equal(classifyAttempt({verdicts: ['reviewed'], effective_support: 'closed_book'}).kind, 'reviewed');
    assert.equal(isSolved({verdicts: ['correct'], effective_support: 'saw_solution'}), false);
  });

  it('classifies empty or incorrect verdicts as loss', () => {
    assert.equal(classifyAttempt({verdicts: ['incorrect'], effective_support: 'closed_book'}).kind, 'loss');
    assert.equal(classifyAttempt({verdicts: [], effective_support: 'closed_book'}).kind, 'loss');
  });
});

describe('studyLabels', () => {
  it('maps plan reasons to Russian labels', () => {
    assert.equal(displayReason('new_practice'), 'Новая задача по теме');
    assert.equal(displayReason('Новая практика по навыку'), 'Новая задача по теме');
    assert.equal(displayReason('review_due'), 'Пора закрепить');
    assert.equal(displayReason('transfer_check'), 'Проверка переноса');
    assert.equal(displayReason('other'), 'В плане на сегодня');
  });

  it('provides Russian labels for all core sections and skill states', () => {
    assert.equal(sections.probability, 'Вероятности');
    assert.equal(sections.discrete, 'Дискретная математика');
    assert.equal(sections.algorithms, 'Алгоритмы и структуры данных');
    assert.equal(sections.ml_interview, 'ML · Собеседование');
    assert.equal(skillLabels.transfer_confirmed, 'Перенос подтверждён');
    assert.equal(skillLabels.review_due, 'Пора повторить');
  });
});

describe('LibraryAtlasModel', () => {
  it('sorts problems by section rank, level and id', () => {
    const problems = [
      {id: 'PR-10', title: 'Ten', primary_skill_id: 'v2.PR.01', section: 'probability', level: 'A'},
      {id: 'LA-02', title: 'Two', primary_skill_id: 'v2.LA.01', section: 'linalg', level: 'B'},
      {id: 'LA-01', title: 'One', primary_skill_id: 'v2.LA.01', section: 'linalg', level: 'A'},
      {id: 'PR-02', title: 'TwoP', primary_skill_id: 'v2.PR.01', section: 'probability', level: 'A'},
    ];
    const sorted = sortProblems(problems);
    assert.deepEqual(sorted.map(p => p.id), ['LA-01', 'LA-02', 'PR-02', 'PR-10']);
  });

  it('sorts materials respecting prerequisites', () => {
    const items = [
      {id: 'topic-b', title: 'B', materials: {core: true}, prerequisites: ['topic-a']},
      {id: 'topic-a', title: 'A', materials: {core: true}, prerequisites: []},
    ];
    const sorted = sortMaterials(items);
    assert.deepEqual(sorted.map(m => m.id), ['topic-a', 'topic-b']);
  });

  it('filters problems, topics and disciplines by active track', () => {
    const track = {
      id: 'cu-2026',
      title: 'ЦУ',
      sections: ['linalg', 'logic'],
      skill_ids: ['v2.LA.01'],
    };
    assert.equal(isProblemInTrack({primary_skill_id: 'v2.LA.01', section: 'calculus'}, track), true);
    assert.equal(isProblemInTrack({primary_skill_id: 'v2.PR.01', section: 'probability'}, track), false);
    assert.equal(isProblemInTrack({primary_skill_id: 'v2.PR.01', section: 'probability'}, null), true);

    const laDisc = atlasDisciplines.find(d => d.id === 'linalg');
    assert.ok(laDisc);
    assert.equal(isDisciplineInTrack(laDisc, track), true);
    assert.equal(isTopicInTrack({id: 't1', title: 'T1', description: '', skills: ['v2.LA.01'], materials: []}, track), true);
    assert.equal(isTopicInTrack({id: 't2', title: 'T2', description: '', skills: ['v2.PR.99'], materials: []}, track), false);
  });

  it('detects digests and side-quest ids', () => {
    assert.equal(isDigestMaterial({id: 'd1', title: 'D', materials: {core: true}, role: 'digest'}), true);
    assert.equal(isDigestMaterial({id: 'c1', title: 'C', materials: {core: true}, role: 'canonical'}), false);
    assert.equal(isSideQuestId('sq-antifraud-01'), true);
    assert.equal(isSideQuestId('sq-ml-w01'), false);
    assert.equal(isSideQuestId('la-vectors'), false);
  });

  it('finds atlas location and next ordered material', () => {
    const materials = [
      {id: 'la-1-1-vectors', title: 'Векторы', materials: {core: true}, skill_ids: ['v2.LA.01']},
      {id: 'la-1-2-matrices', title: 'Матрицы', materials: {theory: true}, skill_ids: ['v2.LA.02'], prerequisites: ['la-1-1-vectors']},
    ];
    const loc = findAtlasLocation('la-1-1-vectors', materials, []);
    assert.equal(loc?.discipline.id, 'linalg');
    const next = nextOrderedMaterial('la-1-1-vectors', materials, 'core');
    assert.equal(next?.material.id, 'la-1-2-matrices');
    assert.equal(next?.kind, 'theory');
  });

  it('stores and consumes atlas beacon once', () => {
    requestAtlasBeacon('la-systems', 'la-1-1-vectors');
    assert.deepEqual(takeAtlasBeacon('la-systems'), {topic: 'la-systems', material: 'la-1-1-vectors'});
    assert.equal(takeAtlasBeacon('la-systems'), null);
    requestAtlasBeacon('la-systems', 'la-1-1-vectors');
    assert.equal(takeAtlasBeacon('other-topic'), null);
    assert.equal(takeAtlasBeacon('la-systems'), null);
  });
});

describe('TheoryNotesModel', () => {
  const sampleNotes = [
    {
      id: 'n1', topic_id: 't1', material_kind: 'theory', scope: 'chapter',
      chapter_index: 1, chapter_title: 'Глава 2', tone: 'gold', note: '   ',
      created_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-01T10:00:00Z', revision: 1,
    },
    {
      id: 'n2', topic_id: 't1', material_kind: 'theory', scope: 'phrase',
      chapter_index: 1, chapter_title: 'Глава 2', start_offset: 10, end_offset: 25,
      tone: 'azure', note: 'Важная лемма',
      created_at: '2026-12-02T10:00:00Z', updated_at: '2026-12-02T10:00:00Z', revision: 1,
    },
    {
      id: 'n3', topic_id: 't1', material_kind: 'core', scope: 'phrase',
      chapter_index: 0, chapter_title: 'Глава 1', start_offset: 5, end_offset: 12,
      tone: 'emerald', note: 'Другая часть',
      created_at: '2026-12-03T10:00:00Z', updated_at: '2026-12-03T10:00:00Z', revision: 1,
    },
  ];

  it('checks note comment presence and filters by material/kind', () => {
    assert.equal(hasNoteComment(sampleNotes[0]), false);
    assert.equal(hasNoteComment(sampleNotes[1]), true);
    assert.deepEqual(notesForMaterial(sampleNotes, 't1', 'theory').map(n => n.id), ['n1', 'n2']);
    assert.deepEqual(notesForMaterial(sampleNotes, 't1', 'core').map(n => n.id), ['n3']);
    assert.deepEqual(notesForMaterial(sampleNotes, undefined, 'theory'), []);
  });

  it('resolves chapter index by title fallback and clamps out-of-range index', () => {
    const chapters = [{title: 'Введение'}, {title: 'Глава 2'}, {title: 'Итоги'}];
    assert.equal(resolveNoteChapterIndex({chapter_index: 99, chapter_title: 'Глава 2'}, chapters), 1);
    assert.equal(resolveNoteChapterIndex({chapter_index: 2, chapter_title: 'Итоги'}, chapters), 2);
    assert.equal(resolveNoteChapterIndex({chapter_index: 99, chapter_title: 'Нет такой'}, chapters), 2);

    const sorted = sortChapterNotes([sampleNotes[1], sampleNotes[0]]);
    assert.deepEqual(sorted.map(n => n.id), ['n1', 'n2']);
  });

  it('pluralizes Russian counts correctly', () => {
    assert.equal(pluralNotes(1), '1 помета');
    assert.equal(pluralNotes(2), '2 пометы');
    assert.equal(pluralNotes(5), '5 помет');
    assert.equal(pluralNotes(11), '11 помет');
    assert.equal(pluralNotes(21), '21 помета');
    assert.equal(pluralHighlights(1), '1 выделение');
    assert.equal(pluralHighlights(3), '3 выделения');
    assert.equal(pluralHighlights(14), '14 выделений');
  });

  it('locates side-quest topic in virtual discipline', () => {
    const loc = locateTopicInAtlas('sq-antifraud-01', [], []);
    assert.equal(loc.discipline.id, 'side-quests');
  });
});

describe('readingProgress fonts', () => {
  it('exposes Onest, Montserrat, Inter, Helvetica, and Roboto with persistence', () => {
    assert.deepEqual(
      READER_FONTS.map(f => f.id),
      ['onest', 'montserrat', 'inter', 'helvetica', 'roboto'],
    );
    const store = new Map();
    const prev = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {store.set(k, String(v));},
      removeItem: k => {store.delete(k);},
    };
    try {
      assert.equal(readFontFamily(), 'onest');
      writeFontFamily('montserrat');
      assert.equal(readFontFamily(), 'montserrat');
      store.set('crucible-reader-font-family', 'unknown');
      assert.equal(readFontFamily(), 'onest');
      assert.match(readerFontStack('inter'), /Inter/);
      assert.match(readerFontStack('helvetica'), /Helvetica/);
      assert.match(readerFontStack('roboto'), /Roboto/);
    } finally {
      globalThis.localStorage = prev;
    }
  });
});

import {glossaryEntries, termAnchor} from '../termGlossary.ts';

describe('glossary for popover terms', () => {
  it('finds a term by the anchor the build script writes', () => {
    const entries = glossaryEntries('# Глоссарий\n\nВводный текст.\n\n## Архитектура\n\n### Patroni\n\nАгент на узле.\n\n*Где:* вопрос 10\n\n### PromQL `rate(...)` и состояния алертов (`Pending` vs `Firing`)\n\nСчётчики.\n\n## Мониторинг\n\nТекст раздела.');
    assert.equal(entries.get('patroni').text, 'Агент на узле.\n\n*Где:* вопрос 10');
    assert.equal(termAnchor('PromQL `rate(...)` и состояния алертов (`Pending` vs `Firing`)'), 'promql-rate-и-состояния-алертов-pending-vs-firing');
    assert.equal(entries.get('promql-rate-и-состояния-алертов-pending-vs-firing').text, 'Счётчики.');
    assert.equal(entries.size, 2);
  });
});
