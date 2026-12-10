import {useEffect, useMemo, useState} from 'react';
import {SheetHead} from './SheetHead';
import {InlineLoading} from './Feedback';
import type {CSSProperties} from 'react';
import {MathText} from './MarkdownView';
import {atlasDisciplines, isSideQuestId} from './LibraryAtlasModel';
import type {AtlasMaterial, AtlasProblem} from './LibraryAtlasModel';
import {activateRoute, routeHref} from './BrowserNavigation';
import type {Route} from './BrowserNavigation';
import {TheoryNoteCard} from './TheoryNotesComponents';
import {
  SIDE_QUEST_VIRTUAL_DISCIPLINE,
  hasNoteComment,
  locateTopicInAtlas,
  noteTones,
  pluralHighlights,
  pluralNotes,
} from './TheoryNotesModel';
import type {NoteTone, TheoryNote, TheoryNotesController} from './TheoryNotesModel';

type KindFilter = 'all' | 'commented' | 'highlights' | 'phrase' | 'chapter';

type Props = {
  controller: TheoryNotesController;
  catalog: {content_release_id: string; topics: AtlasMaterial[]; problems: AtlasProblem[]} | null;
  initialDiscipline?: string;
  onBack: () => void;
  onOpenNote: (route: Route) => void;
};

const NOTES_FILTERS_KEY = 'crucible-notes-filters';
function readNotesFilters(): {query?: string; discipline?: string; topic?: string; kind?: KindFilter; tone?: NoteTone | ''} {
  try {return JSON.parse(sessionStorage.getItem(NOTES_FILTERS_KEY) || '{}') || {};} catch {return {};}
}

export function TheoryNotesAtlas({controller, catalog, initialDiscipline, onBack, onOpenNote}: Props) {
  // Фильтры переживают переход к помете и возврат назад (в пределах вкладки).
  const saved = useMemo(readNotesFilters, []);
  const [query, setQuery] = useState(saved.query ?? '');
  const [disciplineFilter, setDisciplineFilter] = useState(initialDiscipline ?? saved.discipline ?? '');
  const [topicFilter, setTopicFilter] = useState(saved.topic ?? '');
  const [kindFilter, setKindFilter] = useState<KindFilter>(saved.kind ?? 'all');
  const [toneFilter, setToneFilter] = useState<NoteTone | ''>(saved.tone ?? '');
  useEffect(() => {
    try {sessionStorage.setItem(NOTES_FILTERS_KEY, JSON.stringify({query, discipline: disciplineFilter, topic: topicFilter, kind: kindFilter, tone: toneFilter}));} catch { /* Фильтры — удобство. */ }
  }, [query, disciplineFilter, topicFilter, kindFilter, toneFilter]);

  const materials = catalog?.topics || [];
  const problems = catalog?.problems || [];

  const enriched = useMemo(() => {
    return controller.notes.map(note => {
      const located = locateTopicInAtlas(note.topic_id, materials, problems);
      return {
        note,
        discipline: located.discipline,
        atlasTopic: located.topic,
        materialTitle: located.material?.title || note.topic_id,
      };
    });
  }, [controller.notes, materials, problems]);

  const countsByDiscipline = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of enriched) {
      if (item.discipline) {
        counts[item.discipline.id] = (counts[item.discipline.id] || 0) + 1;
      }
    }
    return counts;
  }, [enriched]);

  const treatisesInDiscipline = useMemo(() => {
    const map = new Map<string, {key: string; topicId: string; kind: 'core' | 'theory'; title: string; count: number}>();
    for (const item of enriched) {
      if (disciplineFilter && item.discipline?.id !== disciplineFilter) continue;
      const key = `${item.note.topic_id}:${item.note.material_kind}`;
      const existing = map.get(key);
      if (existing) existing.count += 1;
      else map.set(key, {key, topicId: item.note.topic_id, kind: item.note.material_kind, title: item.materialTitle, count: 1});
    }
    return [...map.values()].sort((a, b) => b.count - a.count || a.title.localeCompare(b.title, 'ru'));
  }, [enriched, disciplineFilter]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return enriched.filter(item => {
      if (disciplineFilter && item.discipline?.id !== disciplineFilter) return false;
      if (topicFilter && `${item.note.topic_id}:${item.note.material_kind}` !== topicFilter) return false;
      if (toneFilter && item.note.tone !== toneFilter) return false;
      if (kindFilter === 'commented' && !hasNoteComment(item.note)) return false;
      if (kindFilter === 'highlights' && hasNoteComment(item.note)) return false;
      if (kindFilter === 'phrase' && item.note.scope !== 'phrase') return false;
      if (kindFilter === 'chapter' && item.note.scope !== 'chapter') return false;
      if (needle) {
        const hay = [
          item.materialTitle,
          item.note.topic_id,
          item.note.chapter_title,
          item.note.quote,
          item.note.note,
          item.discipline?.title || '',
          item.discipline?.hall || '',
        ].join(' ').toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [enriched, disciplineFilter, topicFilter, toneFilter, kindFilter, query]);

  const groups = useMemo(() => {
    const map = new Map<string, {
      key: string;
      topicId: string;
      materialKind: 'core' | 'theory';
      title: string;
      discipline?: typeof atlasDisciplines[number];
      atlasTopicId?: string;
      items: TheoryNote[];
    }>();
    for (const entry of filtered) {
      const key = `${entry.note.topic_id}:${entry.note.material_kind}`;
      let group = map.get(key);
      if (!group) {
        group = {
          key,
          topicId: entry.note.topic_id,
          materialKind: entry.note.material_kind,
          title: entry.materialTitle,
          discipline: entry.discipline,
          atlasTopicId: entry.atlasTopic?.id,
          items: [],
        };
        map.set(key, group);
      }
      group.items.push(entry.note);
    }
    return [...map.values()].map(group => ({
      ...group,
      items: [...group.items].sort((a, b) => {
        if (a.chapter_index !== b.chapter_index) return a.chapter_index - b.chapter_index;
        if (a.scope !== b.scope) return a.scope === 'chapter' ? -1 : 1;
        return (a.start_offset ?? Number.MAX_SAFE_INTEGER) - (b.start_offset ?? Number.MAX_SAFE_INTEGER);
      }),
    }));
  }, [filtered]);

  const totalCommented = controller.notes.filter(hasNoteComment).length;
  const totalHighlights = controller.notes.length - totalCommented;
  const totalTreatises = new Set(controller.notes.map(n => `${n.topic_id}:${n.material_kind}`)).size;

  function noteTargetRoute(note: TheoryNote, disciplineId?: string, atlasTopicId?: string): Route {
    if (disciplineId === 'side-quests' || isSideQuestId(note.topic_id)) {
      return {
        page: 'side-quests',
        topicId: note.topic_id,
        material: note.material_kind,
        releaseId: catalog?.content_release_id || note.content_release_id || undefined,
        chapter: note.chapter_index,
        noteId: note.id,
      };
    }
    return {
      page: 'library',
      topicId: note.topic_id,
      material: note.material_kind,
      releaseId: catalog?.content_release_id || note.content_release_id || undefined,
      chapter: note.chapter_index,
      noteId: note.id,
      atlasDiscipline: disciplineId,
      atlasTopic: atlasTopicId,
    };
  }

  function treatiseRoute(topicId: string, materialKind: 'core' | 'theory', disciplineId?: string, atlasTopicId?: string): Route {
    if (disciplineId === 'side-quests' || isSideQuestId(topicId)) {
      return {
        page: 'side-quests',
        topicId,
        material: materialKind,
        releaseId: catalog?.content_release_id || undefined,
      };
    }
    return {
      page: 'library',
      topicId,
      material: materialKind,
      releaseId: catalog?.content_release_id || undefined,
      atlasDiscipline: disciplineId,
      atlasTopic: atlasTopicId,
    };
  }

  return (
    <section className="atlas-notes-view" aria-label="Свод помет на полях">
      <div className="atlas-folio atlas-notes-folio sheet">
        <SheetHead
          className="atlas-heading atlas-notes-heading"
          seal="notes"
          back={<button type="button" className="atlas-back text-button" onClick={onBack}>
            {initialDiscipline ? '← К своду дисциплины' : '← Вся библиотека'}
          </button>}
          brow="Записи Белого Атласа"
          title="Пометы на полях"
          sub={<p>
            {controller.notes.length > 0
              ? `${pluralNotes(controller.notes.length)} в ${totalTreatises} ${totalTreatises === 1 ? 'трактате' : 'трактатах'} · ${totalCommented} с заметкой · ${pluralHighlights(totalHighlights)}`
              : 'Личные выделения фраз и заметки к страницам трактатов библиотеки.'}
          </p>}
        />
        {controller.error && (
          <div className="alert atlas-notes-alert" role="alert">
            {controller.error}
            <button type="button" onClick={controller.clearError} aria-label="Скрыть ошибку">×</button>
          </div>
        )}

        <div className="atlas-notes-controls">
          <label className="atlas-notes-search">
            <span>Поиск по пометам</span>
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Фраза, заметка, раздел или название трактата"
            />
          </label>

          <div className="atlas-notes-filter-row" role="group" aria-label="Фильтр по дисциплине">
            <button
              type="button"
              className={'notes-filter-chip' + (!disciplineFilter ? ' selected' : '')}
              aria-pressed={!disciplineFilter}
              onClick={() => {
                setDisciplineFilter('');
                setTopicFilter('');
              }}
            >
              Весь Атлас <span>{controller.notes.length}</span>
            </button>
            {[...atlasDisciplines, ...(countsByDiscipline[SIDE_QUEST_VIRTUAL_DISCIPLINE.id] ? [SIDE_QUEST_VIRTUAL_DISCIPLINE] : [])].map(d => (
              <button
                key={d.id}
                type="button"
                className={'notes-filter-chip' + (disciplineFilter === d.id ? ' selected' : '')}
                style={{'--discipline-color': d.color} as CSSProperties}
                aria-pressed={disciplineFilter === d.id}
                onClick={() => {
                  setDisciplineFilter(d.id);
                  setTopicFilter('');
                }}
              >
                {d.title} {countsByDiscipline[d.id] ? <span>{countsByDiscipline[d.id]}</span> : null}
              </button>
            ))}
          </div>

          <div className="atlas-notes-subfilters">
            <div className="atlas-notes-filter-row" role="group" aria-label="Фильтр по виду помет">
              {(
                [
                  ['all', 'Все'],
                  ['commented', 'С заметкой'],
                  ['highlights', 'Только выделения'],
                  ['phrase', 'Фразы'],
                  ['chapter', 'Страницы'],
                ] as [KindFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={'notes-filter-chip' + (kindFilter === value ? ' selected' : '')}
                  aria-pressed={kindFilter === value}
                  onClick={() => setKindFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="atlas-notes-filter-row" role="group" aria-label="Фильтр по тону чернил">
              <button
                type="button"
                className={'notes-filter-chip' + (!toneFilter ? ' selected' : '')}
                aria-pressed={!toneFilter}
                onClick={() => setToneFilter('')}
              >
                Все тона
              </button>
              {noteTones.map(tone => (
                <button
                  key={tone.id}
                  type="button"
                  className={'notes-filter-chip notes-tone-chip' + (toneFilter === tone.id ? ' selected' : '')}
                  data-tone={tone.id}
                  aria-pressed={toneFilter === tone.id}
                  onClick={() => setToneFilter(toneFilter === tone.id ? '' : tone.id)}
                >
                  <span className="tone-swatch" aria-hidden="true" />
                  {tone.label}
                </button>
              ))}
            </div>
          </div>

          {treatisesInDiscipline.length > 1 && (
            <div className="atlas-notes-filter-row atlas-notes-treatises" role="group" aria-label="Фильтр по трактату">
              <button
                type="button"
                className={'notes-filter-chip' + (!topicFilter ? ' selected' : '')}
                aria-pressed={!topicFilter}
                onClick={() => setTopicFilter('')}
              >
                Все трактаты
              </button>
              {treatisesInDiscipline.map(item => (
                <button
                  key={item.key}
                  type="button"
                  className={'notes-filter-chip' + (topicFilter === item.key ? ' selected' : '')}
                  aria-pressed={topicFilter === item.key}
                  onClick={() => setTopicFilter(topicFilter === item.key ? '' : item.key)}
                >
                  <MathText text={item.title} inline /> <span>{item.count}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="atlas-notes-content">
          {controller.loading ? (
            <InlineLoading label="Загрузка помет"/>
          ) : controller.notes.length === 0 ? (
            <div className="atlas-notes-empty">
              <h2>Поля трактатов пока чисты</h2>
              <p>
                Откройте любой трактат Библиотеки, выделите фразу в тексте или отметьте страницу целиком —
                все выделения и заметки соберутся в этом своде.
              </p>
              <button type="button" onClick={onBack}>Открыть библиотеку</button>
            </div>
          ) : groups.length === 0 ? (
            <div className="atlas-notes-empty">
              <h2>По выбранным условиям помет нет</h2>
              <p>Измените поиск или снимите часть фильтров, чтобы увидеть остальные записи.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setDisciplineFilter('');
                  setTopicFilter('');
                  setKindFilter('all');
                  setToneFilter('');
                }}
              >
                Показать все пометы
              </button>
            </div>
          ) : (
            <div className="atlas-notes-groups">
              {groups.map(group => {
                const openTreatise = treatiseRoute(group.topicId, group.materialKind, group.discipline?.id, group.atlasTopicId);
                return (
                  <section
                    key={group.key}
                    className="atlas-notes-group"
                    style={group.discipline ? ({'--discipline-color': group.discipline.color} as CSSProperties) : undefined}
                  >
                    <header className="atlas-notes-group-head">
                      <div>
                        <span className="eyebrow">
                          {group.discipline ? `${group.discipline.title} · ${group.discipline.hall}` : 'Библиотека Белого Атласа'}
                          {' · '}
                          {group.materialKind === 'core' ? 'Ядро' : 'Теория'}
                        </span>
                        <h2><MathText text={group.title} inline /></h2>
                      </div>
                      <a
                        className="atlas-notes-open-link"
                        href={routeHref(openTreatise)}
                        onClick={event => activateRoute(event, openTreatise, onOpenNote)}
                      >
                        Открыть трактат ({group.items.length}) →
                      </a>
                    </header>
                    <div className="atlas-notes-list">
                      {group.items.map(note => {
                        const target = noteTargetRoute(note, group.discipline?.id, group.atlasTopicId);
                        const chapterLabel = `Раздел ${String(note.chapter_index + 1).padStart(2, '0')}${note.chapter_title ? ' · ' + note.chapter_title : ''}`;
                        return (
                          <TheoryNoteCard
                            key={note.id}
                            note={note}
                            chapterLabel={chapterLabel}
                            busy={controller.busy}
                            jumpLabel="К месту в трактате →"
                            onJump={() => onOpenNote(target)}
                            onSave={async patch => {
                              await controller.update(note, patch);
                            }}
                            onDelete={async () => {
                              await controller.remove(note);
                            }}
                          />
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
