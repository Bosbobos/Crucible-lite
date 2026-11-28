import {useMemo} from 'react';
import {MathText} from './MarkdownView';
import {ChoiceButtons} from './Choice';
import {readingMarks} from './LibraryAtlasModel';
import type {AtlasMaterial, AtlasProblem} from './LibraryAtlasModel';
import {activateRoute, routeHref} from './BrowserNavigation';
import type {Route} from './BrowserNavigation';
import {pluralNotes} from './TheoryNotesModel';
import type {TheoryNotesController} from './TheoryNotesModel';
import {ML_COURSE_BLOCKS, SIDE_QUESTS, isSideQuestTopic} from './SideQuestsModel';
import type {SideQuestBlock, SideQuestDef, SideQuestTopicMeta, SideQuestTrackModule} from './SideQuestsModel';
import './side-quests.css';

type Props = {
  catalog: {content_release_id: string; topics: AtlasMaterial[]; problems: AtlasProblem[]} | null;
  loading: boolean;
  catalogError: boolean;
  route: Route;
  notes: TheoryNotesController;
  onNavigate: (route: Route, replace?: boolean) => void;
  onRetry: () => void;
  onSearch: () => void;
};

export function SideQuests({
  catalog,
  loading,
  catalogError,
  route,
  notes,
  onNavigate,
  onRetry,
  onSearch,
}: Props) {
  const materials = catalog?.topics || [];
  const marks = readingMarks(catalog?.content_release_id || '');
  const query = route.query || '';
  const selectedBlock = route.sideQuestBlock || '';
  const activeQuest = route.sideQuest ? SIDE_QUESTS.find(q => q.id === route.sideQuest) : undefined;

  const catalogById = useMemo(
    () => new Map(materials.filter(isSideQuestTopic).map(m => [m.id, m])),
    [materials],
  );

  const notesCountByTopic = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of notes.notes) {
      if (item.topic_id.startsWith('sq-')) {
        map.set(item.topic_id, (map.get(item.topic_id) || 0) + 1);
      }
    }
    return map;
  }, [notes.notes]);

  const totalSqNotes = useMemo(
    () => notes.notes.filter(item => item.topic_id.startsWith('sq-')).length,
    [notes.notes],
  );

  const filteredBlocks = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const isLibraryBlock = ML_COURSE_BLOCKS.some(block => block.id === selectedBlock);
    return ML_COURSE_BLOCKS
      .filter(block => !isLibraryBlock || block.id === selectedBlock)
      .map(block => ({
        ...block,
        topics: block.topics.filter(topic => {
          if (!needle) return true;
          const hay = [
            topic.id,
            `неделя ${topic.week}`,
            topic.title,
            topic.summary,
            ...topic.tags,
          ].join(' ').toLowerCase();
          return hay.includes(needle);
        }),
      }))
      .filter(block => block.topics.length > 0);
  }, [query, selectedBlock]);

  const publishedCount = useMemo(
    () => ML_COURSE_BLOCKS.flatMap(b => b.topics).filter(t => {
      const mat = catalogById.get(t.id);
      return Boolean(mat?.materials?.theory || mat?.materials?.core);
    }).length,
    [catalogById],
  );

  function topicRoute(id: string, questId?: string): Route {
    const mat = catalogById.get(id);
    const mark = marks[id];
    const part = mark && mat?.materials?.[mark.material as 'core' | 'theory']
      ? mark.material
      : mat?.materials?.theory ? 'theory' : 'core';
    return {
      page: 'side-quests',
      topicId: id,
      material: part,
      releaseId: catalog?.content_release_id,
      chapter: mark?.material === part ? mark.chapter : undefined,
      sideQuest: questId ?? route.sideQuest,
      sideQuestBlock: route.sideQuestBlock,
    };
  }

  function questProgress(quest: SideQuestDef) {
    const modules = quest.modules || [];
    if (!modules.length) return {started: 0, total: 0, resumeModule: undefined as SideQuestTrackModule | undefined};
    const startedList = modules.filter(m => Boolean(marks[m.id]));
    const firstUnstarted = modules.find(m => !marks[m.id]);
    const resumeModule = firstUnstarted || modules[modules.length - 1];
    return {started: startedList.length, total: modules.length, resumeModule};
  }

  function renderTrackModuleCard(mod: SideQuestTrackModule) {
    const mat = catalogById.get(mod.id);
    const available = Boolean(mat?.materials?.theory || mat?.materials?.core);
    const mark = marks[mod.id];
    const noteCount = notesCountByTopic.get(mod.id) || 0;
    const body = (
      <>
        <div className="sq-topic-meta">
          <span className="sq-week-pill">Модуль {mod.order} · Этап {mod.stageRoman}</span>
          <span className="sq-hours-pill">{mod.hours} · {mod.badgeLabel}</span>
        </div>
        <h3><MathText text={mat?.title || mod.title} inline /></h3>
        <p className="sq-topic-summary">{mod.summary}</p>
        <div className="sq-tags" aria-label="Ключевые темы модуля">
          {mod.tags.map(tag => <span key={tag} className="sq-tag">{tag}</span>)}
        </div>
        <div className="sq-topic-foot">
          <span className="sq-topic-status">
            {loading
              ? 'Загрузка…'
              : available
                ? (mark ? 'Чтение начато' : 'Открыть модуль')
                : 'Материал готовится'}
          </span>
          <span className="sq-topic-right">
            {noteCount > 0 && <span className="atlas-leaf-notes" title={pluralNotes(noteCount)}>{noteCount}</span>}
            {available && <span aria-hidden="true">→</span>}
          </span>
        </div>
      </>
    );

    if (!available) {
      return (
        <article key={mod.id} className="sq-topic-card sq-module-card sq-topic-card-disabled" id={'sq-module-' + mod.id}>
          {body}
        </article>
      );
    }

    const next = topicRoute(mod.id, mod.questId);
    return (
      <a
        key={mod.id}
        id={'sq-module-' + mod.id}
        className="sq-topic-card sq-module-card"
        href={routeHref(next)}
        onClick={event => activateRoute(event, next, target => onNavigate(target))}
      >
        {body}
      </a>
    );
  }

  function renderTopicCard(meta: SideQuestTopicMeta) {
    const mat = catalogById.get(meta.id);
    const available = Boolean(mat?.materials?.theory || mat?.materials?.core);
    const mark = marks[meta.id];
    const noteCount = notesCountByTopic.get(meta.id) || 0;
    const body = (
      <>
        <div className="sq-topic-meta">
          <span className="sq-week-pill">Неделя {meta.week}</span>
          <span className="sq-source-pill" data-mode={meta.sourceMode}>{meta.sourceLabel}</span>
        </div>
        <h3><MathText text={mat?.title || meta.title} inline /></h3>
        <p className="sq-topic-summary">{meta.summary}</p>
        <div className="sq-tags" aria-label="Ключевые понятия">
          {meta.tags.map(tag => <span key={tag} className="sq-tag">{tag}</span>)}
        </div>
        <div className="sq-topic-foot">
          <span className="sq-topic-status">
            {loading
              ? 'Загрузка…'
              : available
                ? (mark ? 'Чтение начато' : 'Открыть трактат')
                : 'Материал готовится'}
          </span>
          <span className="sq-topic-right">
            {noteCount > 0 && <span className="atlas-leaf-notes" title={pluralNotes(noteCount)}>{noteCount}</span>}
            {available && <span aria-hidden="true">→</span>}
          </span>
        </div>
      </>
    );

    if (!available) {
      return (
        <article key={meta.id} className="sq-topic-card sq-topic-card-disabled" id={'sq-topic-' + meta.id}>
          {body}
        </article>
      );
    }

    const next = topicRoute(meta.id);
    return (
      <a
        key={meta.id}
        id={'sq-topic-' + meta.id}
        className="sq-topic-card"
        href={routeHref(next)}
        onClick={event => activateRoute(event, next, target => onNavigate(target))}
      >
        {body}
      </a>
    );
  }

  function renderBlock(block: SideQuestBlock) {
    return (
      <section key={block.id} className="sq-block" aria-labelledby={'sq-block-title-' + block.id}>
        <header className="sq-block-head">
          <span className="sq-block-roman" aria-hidden="true">{block.roman}</span>
          <div>
            <h3 id={'sq-block-title-' + block.id}>{block.title}</h3>
            <p>{block.subtitle}</p>
          </div>
          <span className="sq-block-count">{block.topics.length} тем</span>
        </header>
        <div className="sq-topics-grid">
          {block.topics.map(renderTopicCard)}
        </div>
      </section>
    );
  }

  const activeQuestModules = useMemo(() => {
    if (!activeQuest?.modules?.length) return [];
    if (!selectedBlock) return activeQuest.modules;
    return activeQuest.modules.filter(m => m.stageId === selectedBlock);
  }, [activeQuest, selectedBlock]);

  const activeQuestPublishedCount = useMemo(() => {
    if (!activeQuest?.modules?.length) return 0;
    return activeQuest.modules.filter(m => {
      const mat = catalogById.get(m.id);
      return Boolean(mat?.materials?.theory || mat?.materials?.core);
    }).length;
  }, [activeQuest, catalogById]);

  return (
    <section className="side-quests-page" aria-label="Сайд-квесты">
      {activeQuest && (
        <a
          className="atlas-back"
          href={routeHref({page: 'side-quests'})}
          onClick={event => activateRoute(event, {page: 'side-quests'}, target => onNavigate(target))}
        >
          ← Все сайд-квесты
        </a>
      )}

      <header className="atlas-heading sq-heading">
        <div>
          <span className="eyebrow">Боковой флигель · Белый Атлас</span>
          <h1>{activeQuest ? activeQuest.title : 'Сайд-квесты'}</h1>
          <p>
            {activeQuest
              ? activeQuest.subtitle
              : 'Прикладные цели и отдельные программы самоподготовки вне основной математической траектории.'}
          </p>
        </div>
        <div className="atlas-heading-actions">
          {totalSqNotes > 0 && (
            <a
              className="atlas-notes-trigger"
              href={routeHref({page: 'library', notes: true})}
              onClick={event => activateRoute(event, {page: 'library', notes: true}, target => onNavigate(target))}
            >
              Пометы на полях<span className="notes-count-pill">{totalSqNotes}</span>
            </a>
          )}
          <button type="button" onClick={onSearch}>Поиск ⌘K</button>
        </div>
      </header>

      {activeQuest ? (
        <>
          <section className="atlas-folio sq-quest-detail" aria-label="Дорожная карта сайд-квеста">
            <div className="sq-quest-banner">
              <div className="sq-quest-banner-top">
                <span className={'sq-status-badge' + (activeQuest.status === 'active' ? ' sq-status-badge-active' : '')}>
                  {activeQuest.statusLabel}
                </span>
                <span className="muted">
                  {activeQuest.modules?.length
                    ? `Модулей в каталоге: ${activeQuestPublishedCount} / ${activeQuest.modules.length}${activeQuest.timeBudget ? ' · ' + activeQuest.timeBudget : ''}`
                    : `Опорных трактатов в каталоге: ${publishedCount} / 14`}
                </span>
              </div>
              <p className="sq-quest-summary">{activeQuest.summary}</p>
              <p className="sq-coverage-note">{activeQuest.coverageNote}</p>
            </div>

            <div className={'sq-roadmap' + (activeQuest.steps.length === 4 ? ' sq-roadmap-4' : '')}>
              {activeQuest.steps.map(step => (
                <article key={step.id} className={'sq-step sq-step-' + step.status}>
                  <div className="sq-step-head">
                    <span className="sq-step-roman">{step.roman}</span>
                    <span className={'sq-step-pill sq-step-pill-' + step.status}>{step.statusLabel}</span>
                  </div>
                  <h2>{step.title}</h2>
                  <p>{step.detail}</p>
                </article>
              ))}
            </div>
          </section>

          {activeQuest.modules && activeQuest.modules.length > 0 && (
            <section className="sq-modules-section" aria-label="Модули программы">
              <header className="sq-library-head">
                <div>
                  <span className="eyebrow">Программа трека · {activeQuest.timeBudget || 'Прицельная подготовка'}</span>
                  <h2>Модули программы ({activeQuest.modules.length})</h2>
                  <p>
                    Проходите модули по порядку. Ссылки на базовый 12-недельный курс ML встроены внутрь глав только там, где нужно освежить теорию.
                  </p>
                </div>
              </header>

              <div className="atlas-folio sq-library-folio">
                <div className="sq-filters">
                  <ChoiceButtons
                    label="Этап подготовки"
                    className="sq-block-choices"
                    value={selectedBlock}
                    onChange={stage => onNavigate({...route, sideQuestBlock: stage || undefined}, true)}
                    options={[
                      {value: '', label: `Все этапы (${activeQuest.modules.length})`},
                      ...activeQuest.steps.map(step => ({
                        value: step.id,
                        label: `${step.roman}. ${step.title}`,
                      })),
                    ]}
                  />
                </div>
                <div className="sq-modules-grid">
                  {activeQuestModules.map(renderTrackModuleCard)}
                </div>
              </div>
            </section>
          )}
        </>
      ) : (
        <section className="sq-quests-section" aria-label="Направления сайд-квестов">
          <div className="sq-quests-grid">
            {SIDE_QUESTS.map(quest => {
              const questRoute: Route = {page: 'side-quests', sideQuest: quest.id};
              const isTrack = quest.status === 'active' && Boolean(quest.modules?.length);
              const progress = questProgress(quest);
              const resumeAvailable = progress.resumeModule
                ? Boolean(catalogById.get(progress.resumeModule.id)?.materials?.theory || catalogById.get(progress.resumeModule.id)?.materials?.core)
                : false;
              const resumeRoute = progress.resumeModule && resumeAvailable
                ? topicRoute(progress.resumeModule.id, quest.id)
                : undefined;

              return (
                <article
                  key={quest.id}
                  className={'atlas-folio sq-quest-card' + (isTrack ? ' sq-quest-card-active' : '')}
                >
                  <div className="sq-quest-card-head">
                    <span className="eyebrow">{quest.eyebrow}</span>
                    <span className={'sq-status-badge' + (isTrack ? ' sq-status-badge-active' : '')}>
                      {quest.statusLabel}
                    </span>
                  </div>
                  <h2>{quest.title}</h2>
                  <p className="sq-quest-subtitle">{quest.subtitle}</p>
                  <p className="sq-quest-summary">{quest.summary}</p>

                  {isTrack && (
                    <div className="sq-progress-line">
                      <span>Начато модулей: <strong>{progress.started} / {progress.total}</strong></span>
                      {quest.timeBudget && <span className="muted">{quest.timeBudget}</span>}
                    </div>
                  )}

                  <ol className="sq-mini-steps">
                    {quest.steps.map(step => (
                      <li key={step.id} className={'sq-mini-step sq-mini-step-' + step.status}>
                        <span className="sq-mini-roman">{step.roman}</span>
                        <span>{step.title}</span>
                        <small>{step.statusLabel}</small>
                      </li>
                    ))}
                  </ol>

                  <div className="button-row sq-quest-actions">
                    <a
                      className="sq-action-btn primary"
                      href={routeHref(questRoute)}
                      onClick={event => activateRoute(event, questRoute, target => onNavigate(target))}
                    >
                      {isTrack ? `Открыть программу (${quest.modules!.length} модулей) →` : 'Дорожная карта квеста →'}
                    </a>
                    {resumeRoute && progress.resumeModule ? (
                      <a
                        className="sq-action-link"
                        href={routeHref(resumeRoute)}
                        onClick={event => activateRoute(event, resumeRoute, target => onNavigate(target))}
                      >
                        {progress.started > 0 ? `Продолжить: модуль ${progress.resumeModule.order} →` : 'Начать с модуля 1 →'}
                      </a>
                    ) : (
                      <a className="sq-action-link" href="#sq-ml-library">
                        К библиотеке ML ({publishedCount}/14) ↓
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section id="sq-ml-library" className="sq-library-section" aria-label="Библиотека сайд-квестов">
        <header className="sq-library-head">
          <div>
            <span className="eyebrow">Опорная библиотека · Курс ML ЦУ (12 недель)</span>
            <h2>Библиотека классического ML</h2>
            <p>
              Полный перенос базового курса машинного обучения: используйте как справочник при подготовке или открывайте по точечным ссылкам из прикладных модулей.
            </p>
          </div>
        </header>

        {catalogError && (
          <p className="atlas-catalog-message" role="status">
            Не удалось загрузить каталог материалов.{' '}
            <button type="button" onClick={onRetry}>Повторить загрузку</button>
          </p>
        )}

        <div className="atlas-folio sq-library-folio">
          <div className="sq-filters">
            <label className="sq-search-label">
              <span>Поиск по темам, неделям и терминам</span>
              <input
                type="search"
                value={query}
                onChange={event => onNavigate({...route, query: event.target.value}, true)}
                placeholder="Например: Huber, кросс-валидация, SVM, XGBoost, Неделя 8…"
              />
            </label>
            <ChoiceButtons
              label="Блок курса"
              className="sq-block-choices"
              value={selectedBlock}
              onChange={block => onNavigate({...route, sideQuestBlock: block || undefined}, true)}
              options={[
                {value: '', label: 'Все блоки (14)'},
                ...ML_COURSE_BLOCKS.map(b => ({
                  value: b.id,
                  label: `${b.roman}. ${b.title} (${b.topics.length})`,
                })),
              ]}
            />
          </div>

          <div className="sq-blocks-list">
            {filteredBlocks.length > 0 ? (
              filteredBlocks.map(renderBlock)
            ) : (
              <div className="sq-empty">
                <p>По запросу «{query}» тем не найдено.</p>
                <button
                  type="button"
                  onClick={() => onNavigate({...route, query: '', sideQuestBlock: undefined}, true)}
                >
                  Сбросить фильтры
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </section>
  );
}
