import {sections} from './studyLabels';
import {usePhoneLayout} from './readerTouch';
import {disciplineBySection} from './disciplines';
import {useDeferredValue, useEffect, useRef, useState} from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {MathText} from './MarkdownView';
import {TheoryReader} from './TheoryReader';
import {parseTheoryReference} from './StudyNavigation';
import {MathEditor} from './LazyModules';
import type {MathEditorHandle} from './MathEditor';
import {MaterialInfo} from './MaterialInfo';
import {ChoiceButtons} from './Choice';
import {Emblem} from './Emblem';
import {ERROR_TAG_LABELS} from './studyLabels';
import type {ErrorTagId} from './studyLabels';
import {copyPlainText} from './latexCopy';
import {LatexGuidePanel} from './LatexGuidePanel';
import {AttemptSummaryCard} from './AttemptSummaryCard';
import {hintReveal, useAwaitSpark} from './lib/motion/events';
import {PRACTICE_WIDTH, useLayoutWidth} from './WidthControl';
import type {Attempt, AttemptHelp, AttemptPart, CatalogProblem, JsonRecord, MaterialPanel} from './domainTypes';

export const SUPPORT_LABELS: Record<string, string> = {
  closed_book: 'Без опоры',
  with_theory: 'С теорией',
  with_hint: 'С подсказкой',
  saw_solution: 'Смотрел решение',
};

export const VERDICT_LABELS: Record<string, string> = {
  correct: 'Верно',
  minor_gap: 'Мелкий пробел',
  partial: 'Частично',
  incorrect: 'Неверно',
  reviewed: 'Разобрал решение',
  unfinished: 'Не закончил',
};

const VERDICT_OPTIONS = Object.entries(VERDICT_LABELS).map(([value, label]) => ({value, label}));

const FRESHNESS_KEYS = [
  ['statement_seen_before_attempt', 'Раньше видел это условие'],
  ['solution_seen_before_attempt', 'Раньше видел его решение'],
  ['worked_example_seen_before_attempt', 'Раньше разбирал этот пример'],
] as const;

export function FreshnessBar({
  freshness,
  onSetAll,
  onSetKey,
}: {
  freshness: Record<string, boolean | null>;
  onSetAll: (next: Record<string, boolean | null>) => void;
  onSetKey: (key: string, value: boolean | null) => void;
}) {
  const anyTrue = FRESHNESS_KEYS.some(([k]) => freshness[k] === true);
  const allFalse = FRESHNESS_KEYS.every(([k]) => freshness[k] === false);
  const [expandedSeen, setExpandedSeen] = useState(anyTrue);
  const mode = allFalse ? 'fresh' : (anyTrue || expandedSeen) ? 'seen' : 'unknown';

  return <div className="freshness-bar">
    <ChoiceButtons
      label="Была ли задача новой до этой попытки?"
      value={mode}
      onChange={value => {
        if (value === 'fresh') {
          setExpandedSeen(false);
          onSetAll({
            statement_seen_before_attempt: false,
            solution_seen_before_attempt: false,
            worked_example_seen_before_attempt: false,
          });
        } else if (value === 'unknown') {
          setExpandedSeen(false);
          onSetAll({
            statement_seen_before_attempt: null,
            solution_seen_before_attempt: null,
            worked_example_seen_before_attempt: null,
          });
        } else {
          setExpandedSeen(true);
        }
      }}
      options={[
        {value: 'fresh', label: 'Задача была новой для меня'},
        {value: 'seen', label: 'Уже видел раньше…'},
        {value: 'unknown', label: 'Не знаю'},
      ]}
    />
    {(expandedSeen || anyTrue) && (
      <div className="freshness-details">
        {FRESHNESS_KEYS.map(([key, label]) => (
          <ChoiceButtons
            key={key}
            label={label}
            value={freshness[key] === null || freshness[key] === undefined ? 'unknown' : String(freshness[key])}
            onChange={value => onSetKey(key, value === 'unknown' ? null : value === 'true')}
            options={[
              {value: 'unknown', label: 'Не знаю'},
              {value: 'false', label: 'Нет'},
              {value: 'true', label: 'Да'},
            ]}
          />
        ))}
      </div>
    )}
  </div>;
}

const saveLabels: Record<string, string> = {
  saved: 'Сохранено',
  saving: 'Сохраняем…',
  unsaved: 'Есть несохранённый текст',
  error: 'Не удалось сохранить',
  unknown: 'Сохранение не подтверждено',
};

type EditorMode = 'edit' | 'split' | 'preview';

const EDITOR_MODE_KEY = 'crucible-editor-mode';

function preferredEditorMode(): 'edit' | 'split' {
  try {
    return localStorage.getItem(EDITOR_MODE_KEY) === 'split' ? 'split' : 'edit';
  } catch {
    return 'edit';
  }
}

export function DraftEditor({draft, onChange, saveState, active, onSave, mode, setMode, allowSplit, showSplit = true}: {
  draft: string; onChange: (text: string) => void; saveState: string; active: boolean;
  onSave: () => void; mode: EditorMode; setMode: (mode: EditorMode) => void; allowSplit: boolean; showSplit?: boolean;
}) {
  const field = useRef<MathEditorHandle>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const deferredDraft = useDeferredValue(draft);
  const phone = usePhoneLayout();
  const splitActive = mode === 'split' && allowSplit && !phone;
  const previewText = splitActive ? deferredDraft : draft;

  return <section className="draft notebook" aria-label="Редактор решения">
    <div className="notebook-header"><h2>Моё решение</h2><span className={'save-state ' + saveState} role="status">{saveState === 'saved' ? '✓ ' : ''}{saveLabels[saveState]}</span></div>
    <div className="editor-toolbar">
      <div className="segmented" role="tablist" aria-label="Режим редактора">
        <button type="button" role="tab" aria-selected={mode === 'edit'} onClick={() => setMode('edit')}>Пишу</button>
        {showSplit && !phone && <button type="button" role="tab" aria-selected={mode === 'split'} onClick={() => setMode('split')}>Рядом</button>}
        <button type="button" role="tab" aria-selected={mode === 'preview'} onClick={() => setMode('preview')}>Просмотр</button>
      </div>
      <div className="editor-toolbar-actions">
        {active && mode !== 'preview' && <button type="button" className="formula-button" title="Обернуть выделение в LaTeX" onMouseDown={event => event.preventDefault()} onClick={() => field.current?.formula()}>∑ Формула</button>}
        {mode !== 'preview' && <button type="button" className="guide-toggle-button" aria-expanded={guideOpen} aria-controls="latex-guide-panel" onClick={() => setGuideOpen(open => !open)}>Шпаргалка LaTeX</button>}
      </div>
    </div>
    {guideOpen && mode !== 'preview' && (
      <LatexGuidePanel
        active={active}
        onInsert={(tpl, displayBlock) => field.current?.insertSnippet(tpl, displayBlock)}
        onClose={() => setGuideOpen(false)}
      />
    )}
    <div className={'editor-body' + (splitActive ? ' is-split' : '')}>
      <div className="editor-writing" hidden={mode === 'preview'}>
        <MathEditor ref={field} value={draft} onChange={onChange} readOnly={!active} hideFormulaPeek={splitActive}/>
      </div>
      {(mode === 'preview' || splitActive) && (
        <div className={'draft-preview' + (splitActive ? ' split-preview' : '')}>
          {splitActive && <div className="split-preview-label">Предпросмотр</div>}
          {previewText ? <MathText text={previewText} spaciousMath/> : <p className="muted">Здесь появится текст решения с формулами.</p>}
        </div>
      )}
    </div>
    <div className="editor-footnote"><details className="editor-help"><summary>Помощь редактора</summary><p>LaTeX: <code>$x^2$</code>, макросы <code>@a</code> → <code>\alpha</code>, <code>@/</code> → дробь, <code>Ctrl+Space</code> подсказки, <code>Tab</code> следующий аргумент.</p></details>{active && <button onClick={onSave} aria-label="Сохранить черновик" title="Сохранить черновик">{phone ? 'Сохранить' : '⌘ / Ctrl S'}</button>}</div>
  </section>;
}

function AttemptClock({attempt, visible}: {attempt: Attempt; visible: boolean}) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!visible || attempt.state !== 'running') return;
    const timer = window.setInterval(() => tick(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [attempt.state, visible]);
  const elapsed = attempt.state === 'running' && attempt.heartbeat_at ? Math.min(45, Math.max(0, (Date.now() - Date.parse(attempt.heartbeat_at)) / 1000)) : 0;
  const seconds = Math.floor((attempt.active_seconds || 0) + elapsed);
  return <span>{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</span>;
}

export function deriveObservedSupport(help: AttemptHelp[] = []): string {
  const active = help.filter(h => !h.retracted && h.kind !== 'translation');
  if (active.some(h => h.kind === 'solution')) return 'saw_solution';
  if (active.some(h => ['h1', 'h2', 'h3', 'tutoring'].includes(h.kind))) return 'with_hint';
  if (active.some(h => ['core', 'theory'].includes(h.kind))) return 'with_theory';
  return 'closed_book';
}

export function SolutionComparison({mine, emptyLabel, solutionText, solutionError, busy, onLoadSolution}: {
  mine: ReactNode;
  emptyLabel: string;
  solutionText?: string;
  solutionError?: string;
  busy: boolean;
  onLoadSolution: () => void;
}) {
  const [verifyTab, setVerifyTab] = useState<'mine' | 'reference'>('reference');
  return <>
    <div className="verify-tabs segmented" role="tablist" aria-label="Сверка решения">
      <button role="tab" aria-selected={verifyTab === 'mine'} onClick={() => setVerifyTab('mine')}>Моё решение</button>
      <button role="tab" aria-selected={verifyTab === 'reference'} onClick={() => setVerifyTab('reference')}>Эталон</button>
    </div>

    <div className="verify-split">
      <section className={'verify-pane' + (verifyTab === 'mine' ? ' active-tab' : '')}>
        <h3>Моё решение</h3>
        {mine
          ? <div className="verify-draft">{mine}</div>
          : <p className="muted">{emptyLabel}</p>}
      </section>
      <section className={'verify-pane' + (verifyTab === 'reference' ? ' active-tab' : '')}>
        <h3>Эталонное решение</h3>
        {solutionText
          ? <div className="verify-solution"><MathText text={solutionText}/></div>
          : <div><p className="muted" role={solutionError ? 'alert' : undefined}>{solutionError || 'Загружаем эталонное решение…'}</p><button disabled={busy} onClick={onLoadSolution}>Показать эталонное решение</button></div>}
      </section>
    </div>
  </>;
}

export function PartVerdicts({parts, verdicts, defaultVerdict, onVerdict}: {
  parts: AttemptPart[];
  verdicts: Record<string, string>;
  defaultVerdict?: string;
  onVerdict: (id: string, value: string) => void;
}) {
  return parts.map(part => (
    <ChoiceButtons
      key={part.id}
      label={<MathText text={part.title || part.label || part.id} inline/>}
      value={verdicts[part.id] ?? defaultVerdict}
      onChange={value => onVerdict(part.id, value)}
      options={VERDICT_OPTIONS}
    />
  ));
}

export function ReflectionField({reflection, onReflection}: {
  reflection: string;
  onReflection: (value: string) => void;
}) {
  return <label>Что стоит запомнить?<input value={reflection} onChange={event => onReflection(event.target.value)} placeholder="Метод, первый шаг или причина ошибки"/></label>;
}

export interface WorkspaceProps {
  attempt: Attempt;
  draft: string;
  saveState: string;
  active: boolean;
  verifying: boolean;
  visible: boolean;
  busy: boolean;
  panel: MaterialPanel | null;
  materialPending: ReactNode;
  readerLocation?: JsonRecord;
  verdicts: Record<string, string>;
  errorTag: ErrorTagId | null;
  errorRule: string;
  solutionText: string;
  nextDaily?: {problem: CatalogProblem | null; label: string} | null;
  onStartNext?: () => void;
  freshness: Record<string, boolean | null>;
  reflection: string;
  restore?: {draft: string; revision?: number} | null;
  updatedTheory?: {topicId: string; kind: 'core' | 'theory'; anchor?: string; releaseId?: string; prefer?: boolean} | null;
  onDraft: (v: string) => void;
  onSave: () => void;
  onPause: () => void;
  onHelp: (kind: string, topicId?: string, anchor?: string, atlasLeaf?: undefined, theoryReleaseId?: string) => void;
  onCloseMaterial: () => void;
  onSubmit: (mode: 'submit' | 'give_up') => void;
  onLoadSolution: () => void;
  onFinish: () => void;
  onAbandon: () => void;
  onToday: () => void;
  onVerdict: (partId: string, verdict: string) => void;
  onErrorTag: (v: ErrorTagId | null) => void;
  onErrorRule: (v: string) => void;
  onSetFreshnessAll: (next: Record<string, boolean | null>) => void;
  onFreshness: (key: string, value: boolean | null) => void;
  onReflection: (v: string) => void;
  onRestore: () => void;
  onKeepServer: () => void;
  dayProgress?: {closed: number; total: number} | null;
}

export function Workspace({
  attempt, draft, saveState, active, verifying, visible, busy, panel, materialPending,
  readerLocation, verdicts, errorTag, errorRule, solutionText, nextDaily, onStartNext,
  freshness, reflection, restore, updatedTheory, onDraft, onSave, onPause, onHelp, onCloseMaterial, onSubmit, onLoadSolution,
  onFinish, onAbandon, onToday, onVerdict, onErrorTag, onErrorRule, onSetFreshnessAll, onFreshness, onReflection,
  onRestore, onKeepServer, dayProgress,
}: WorkspaceProps) {
  const [editorMode, setEditorMode] = useState<EditorMode>(() => attempt.state === 'verifying' ? 'preview' : preferredEditorMode());
  const [confirmSolution, setConfirmSolution] = useState(false);
  const [confirmGiveUp, setConfirmGiveUp] = useState(false);
  const [copiedStatement, setCopiedStatement] = useState(false);
  const [statementCollapsed, setStatementCollapsed] = useState(false);
  const copyTimer = useRef<number | null>(null);
  const returnScroll = useRef(0);
  const practiceWidth = useLayoutWidth(PRACTICE_WIDTH);
  const observedSupport = attempt.observed_support || deriveObservedSupport(attempt.help);
  const helped = observedSupport !== 'closed_book';
  const materials = attempt.problem.materials || {core: !!attempt.problem.topic_id, theory: !!attempt.problem.topic_id};
  const reference = attempt.problem.theory_sections?.map(parseTheoryReference).find((ref: ReturnType<typeof parseTheoryReference>) => ref?.topicId === attempt.problem.topic_id);
  const useUpdatedTheory = updatedTheory && (updatedTheory.prefer || !(materials.core || materials.theory));
  const theoryKind = useUpdatedTheory ? updatedTheory.kind : reference?.kind || (materials.core ? 'core' : materials.theory ? 'theory' : undefined);
  const hintCount = attempt.problem.hint_count ?? 3;
  // Общий словарь разделов (studyLabels.ts) плюс короткие подписи Стола; отдельная копия теряла разделы («DISCRETE» на листе).
  const sectionNames: Record<string, string> = {...sections, calculus: 'Матанализ', algorithms: 'АСД и Python'};
  const completion = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  // ожидание вердикта: тлеющая искра по контуру нажатой кнопки проверки, пока идёт запрос
  const checkSpark = useAwaitSpark(!!busy), finishSpark = useAwaitSpark(!!busy);
  const hintTitle = panel && /^Подсказка [123]$/.test(panel.title || '') ? panel.title : null;
  const hintBlock = useRef<HTMLDivElement>(null);
  useEffect(() => {if (hintTitle) hintReveal(hintBlock.current?.querySelector('section'));}, [hintTitle]);
  const prevStateRef = useRef<string>(attempt.state);
  const openedState = useRef(attempt.state);
  const resources = useRef<HTMLElement>(null);
  const solutionDialog = useRef<HTMLDialogElement>(null);
  const giveUpDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setEditorMode(attempt.state === 'verifying' || attempt.state === 'completed' ? 'preview' : preferredEditorMode());
    prevStateRef.current = attempt.state;
  }, [attempt.id]);
  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = attempt.state;
    if (attempt.state === 'verifying' && (prev === 'running' || prev === 'paused')) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        completion.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
      }));
    } else if (attempt.state === 'completed' && prev === 'verifying') {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        summaryRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
      }));
    }
  }, [attempt.id, attempt.state]);
  useEffect(() => {
    if (!active) return;
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') { event.preventDefault(); onSave(); }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [active, onSave]);
  useEffect(() => {
    if (confirmSolution) solutionDialog.current?.showModal();
    else solutionDialog.current?.close();
  }, [confirmSolution]);
  useEffect(() => {
    if (confirmGiveUp) giveUpDialog.current?.showModal();
    else giveUpDialog.current?.close();
  }, [confirmGiveUp]);

  function openHelp(kind: string) { returnScroll.current = window.scrollY; onHelp(kind); if (!['h1', 'h2', 'h3'].includes(kind)) window.scrollTo({top: 0}); }
  function openTheory() {
    if (!theoryKind) return;
    returnScroll.current = window.scrollY;
    if (useUpdatedTheory) onHelp(theoryKind, updatedTheory.topicId, updatedTheory.anchor, undefined, updatedTheory.releaseId);
    else onHelp(theoryKind, undefined, reference?.anchor);
    window.scrollTo({top: 0});
  }
  function closeMaterial() { onCloseMaterial(); requestAnimationFrame(() => { window.scrollTo({top: returnScroll.current}); }); }
  function selectEditorMode(next: EditorMode) {
    setEditorMode(next);
    if (next === 'edit' || next === 'split') {
      try { localStorage.setItem(EDITOR_MODE_KEY, next); } catch { /* ignore storage errors */ }
    }
  }
  async function copyStatement() {
    const ok = await copyPlainText(attempt.problem.statement || '');
    if (!ok) return;
    setCopiedStatement(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopiedStatement(false), 2000);
  }
  const reading = !!materialPending || !!panel && !/^Подсказка [123]$/.test(panel.title || '');
  const splitActive = editorMode === 'split' && !reading;
  const editor = (
    <DraftEditor draft={draft} onChange={onDraft} saveState={saveState} active={active} onSave={onSave} mode={editorMode} setMode={selectEditorMode} allowSplit={!reading}/>
  );

  const hasErrorVerdict = attempt.problem.parts.some(p => ['minor_gap', 'partial', 'incorrect', 'reviewed'].includes(verdicts[p.id] || 'correct'));

  return <div
    className={'study-workspace' + (reading ? ' desk-reading' : '') + (splitActive ? ' desk-split' : '')}
    data-custom-width={practiceWidth.isCustom ? 'true' : undefined}
    style={practiceWidth.isCustom ? ({'--practice-width': practiceWidth.value + 'px'} as CSSProperties) : undefined}
  >
    {restore && <div className="alert">Есть локальный черновик, который отличается от серверного.<button onClick={onRestore}>Восстановить в редактор</button><button onClick={onKeepServer}>Оставить серверную запись</button></div>}
    <div className="desk-frame">
    <header className="workspace-heading" hidden={reading}>
      <div className="desk-title">
        <div className="workspace-meta"><Emblem/><span>{sectionNames[attempt.problem.section] || attempt.problem.section} · Испытание <span className="workspace-meta-id">{attempt.problem.id}</span></span></div>
        <h1><MathText text={attempt.problem.title} inline/></h1>
      </div>
      <div className="timer"><AttemptClock attempt={attempt} visible={visible && !reading}/>{active && <button aria-label={attempt.state === 'running' ? 'Пауза' : 'Продолжить таймер'} onClick={onPause}>{attempt.state === 'running' ? 'Ⅱ' : '▶'}</button>}<small>{attempt.state === 'completed' ? 'Завершена' : attempt.state === 'verifying' ? 'На сверке' : attempt.state === 'paused' ? 'На паузе' : 'Время попытки'}</small></div>
    </header>
    <div className="workspace-grid">
      <svg className="desk-joint" viewBox="0 0 104 28" aria-hidden="true">
        <path d="M1 24h23l15-14 13 10 13-10 15 14h23M9 19h16l14-10m26 0 14 10h16" fill="none"/>
        <path d="m52 2 14 12-14 10-14-10Z"/>
        <path d="m52 7 2 4 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="currentColor" stroke="none"/>
      </svg>
      <div className={'problem-column' + (splitActive && statementCollapsed ? ' is-collapsed' : '')}>
        <div className="desk-reader" hidden={!reading}>{reading && (materialPending || (panel && <TheoryReader
          material={panel as Parameters<typeof TheoryReader>[0]['material']}
          discipline={disciplineBySection(attempt.problem.section)}
          {...readerLocation}
          onClose={closeMaterial}
          assistance={active && helped}
          problemPeek={{
            id: attempt.problem.id,
            title: attempt.problem.title,
            statement: attempt.problem.statement || '',
            timerNode: <AttemptClock attempt={attempt} visible={visible && reading}/>,
          }}
        />))}</div>
        <div hidden={reading}>
        <section className="statement problem-paper"><div className="paper-heading"><h2>Условие</h2><div className="paper-heading-actions"><button type="button" className="copy-latex-button" aria-label="Скопировать условие в LaTeX" title="Скопировать всё условие в формате LaTeX" onClick={() => void copyStatement()}>{copiedStatement ? '✓ Скопировано' : 'Копировать LaTeX'}</button>{splitActive && <button type="button" className="statement-collapse-button" aria-expanded={!statementCollapsed} onClick={() => setStatementCollapsed(value => !value)}>{statementCollapsed ? 'Показать условие' : 'Свернуть условие'}</button>}<MaterialInfo label="О задаче" metadata={{ID: attempt.problem.id, Навык: attempt.problem.primary_skill_id, Уровень: attempt.problem.level, Публикация: attempt.problem.content_release_id}}/></div></div>{!(splitActive && statementCollapsed) && <MathText text={attempt.problem.statement || ''}/>}</section>
        <section ref={resources} className="study-resources" aria-labelledby="workspace-resources">
          <div className="resource-heading"><h2 id="workspace-resources">Подсказки и материалы</h2>{helped && <span className="help-badge">{SUPPORT_LABELS[observedSupport]}</span>}</div>
          {!hintCount && <p className="missing-material">Авторские подсказки для этой задачи отсутствуют.</p>}
          <div className="hint-buttons">{[['h1', '1'], ['h2', '2'], ['h3', '3']].slice(0, hintCount).map(([kind, number]) => <button key={kind} aria-label={'Подсказка ' + number} disabled={busy} onClick={() => openHelp(kind)}>{number === '1' ? 'Подсказка 1' : number}</button>)}</div>
          <div ref={hintBlock} className="inline-hint">{panel && /^Подсказка [123]$/.test(panel.title || '') && <section><div className="section-heading"><h3>{panel.title}</h3><button aria-label="Закрыть подсказку" onClick={onCloseMaterial}>×</button></div><MathText text={panel.text}/></section>}</div><div className="resource-links">{theoryKind ? <button disabled={busy} onClick={openTheory}><span>Теория по теме</span><span>↗</span></button> : <p className="missing-material">Теория по теме ещё не добавлена</p>}</div>
          <details className="solution-disclosure"><summary>Готовое решение</summary><p>{verifying || attempt.state === 'completed' ? 'Решение доступно для сверки без влияния на опору.' : 'Открытие готового решения во время попытки фиксируется как просмотр решения.'}</p><button disabled={busy} onClick={() => verifying || attempt.state === 'completed' ? openHelp('solution') : setConfirmSolution(true)}>Открыть решение</button></details>
        </section>
        </div>
      </div>
      <div className="solution-column">
        <div className="mobile-resource-shortcuts" hidden={reading}>{theoryKind && <button disabled={busy} onClick={openTheory}>Теория по теме ↗</button>}<button onClick={() => resources.current?.scrollIntoView({behavior: 'smooth', block: 'start'})}>Подсказки ↓</button></div>
        {editor}
      </div>
    </div>

    {active && <div className="attempt-actions" hidden={reading}>
      <div className="attempt-actions-secondary">
        <button className="quiet" disabled={busy} onClick={() => setConfirmGiveUp(true)}>Не смог решить…</button>
      </div>
      <span className="desk-motto">Свет не заменяет доказательства.</span>
      <button ref={checkSpark.ref} className="primary" disabled={busy} onClick={() => {checkSpark.arm(); onSubmit('submit');}}>Сдать на проверку <span aria-hidden="true">→</span></button>
    </div>}

    {verifying && <div ref={completion} className="card completion verify-panel">
      <div className="section-heading"><h2>Самопроверка решения</h2></div>
      <SolutionComparison mine={draft.trim() ? <MathText text={draft} spaciousMath/> : null}
        emptyLabel="Черновик пуст — сверка с решением на бумаге."
        solutionText={solutionText} busy={busy} onLoadSolution={onLoadSolution}/>
      <PartVerdicts parts={attempt.problem.parts} verdicts={verdicts} defaultVerdict="correct" onVerdict={onVerdict}/>

      <FreshnessBar
        freshness={freshness}
        onSetAll={onSetFreshnessAll}
        onSetKey={onFreshness}
      />

      <div className="support-bar">
        <div className="support-summary">
          <span>
            Опора во время попытки: <strong>{SUPPORT_LABELS[observedSupport]}</strong>
          </span>
        </div>

      </div>

      {hasErrorVerdict && <div className="error-capture-box">
        <ChoiceButtons
          label="Тип ошибки (по желанию)"
          value={errorTag || ''}
          onChange={value => onErrorTag((value || null) as ErrorTagId | null)}
          options={[
            {value: '', label: 'Без тега'},
            ...Object.entries(ERROR_TAG_LABELS).map(([value, label]) => ({value, label})),
          ]}
        />
        <label>
          Правило на будущее
          <input
            value={errorRule}
            onChange={event => onErrorRule(event.target.value)}
            placeholder="Например: перед делением проверять det A = 0 отдельно"
          />
        </label>
      </div>}

      <ReflectionField reflection={reflection} onReflection={onReflection}/>
      <button ref={finishSpark.ref} className="primary" disabled={busy} onClick={() => {finishSpark.arm(); onFinish();}}>
        Подтвердить проверку <span aria-hidden="true">→</span>
      </button>
    </div>}

    {attempt.state === 'completed' && (
      <div ref={summaryRef} className="summary-stage">
        <AttemptSummaryCard attempt={attempt} justFinished={openedState.current !== 'completed'} nextDaily={nextDaily} busy={busy}
          onToday={onToday} onStartNext={onStartNext} dayProgress={dayProgress}/>
      </div>
    )}
    </div>
    {active && <details className="abandon"><summary>Прервать попытку</summary><p>Черновик сохранится, попытка завершится без оценки.</p><button disabled={busy} onClick={onAbandon}>Прервать без оценки</button></details>}
    <dialog ref={solutionDialog} aria-labelledby="solution-title" className="confirm-dialog" onCancel={() => setConfirmSolution(false)} onClick={event => { if (event.target === event.currentTarget) setConfirmSolution(false); }}><h2 id="solution-title">Открыть готовое решение?</h2><p>Для активной попытки это будет отмечено как просмотр готового решения. Если вы хотите свериться со своим решением, лучше нажмите «Сдать на проверку».</p><div className="button-row"><button autoFocus onClick={() => setConfirmSolution(false)}>Вернуться к задаче</button><button className="primary" onClick={() => { setConfirmSolution(false); openHelp('solution'); }}>Открыть</button></div></dialog>
    <dialog ref={giveUpDialog} aria-labelledby="give-up-title" className="confirm-dialog" onCancel={() => setConfirmGiveUp(false)} onClick={event => { if (event.target === event.currentTarget) setConfirmGiveUp(false); }}><h2 id="give-up-title">Завершить попытку и открыть разбор?</h2><p>Черновик будет заморожен, а попытка отметится как просмотр готового решения.</p><div className="button-row"><button autoFocus onClick={() => setConfirmGiveUp(false)}>Вернуться к задаче</button><button className="primary" onClick={() => { setConfirmGiveUp(false); onSubmit('give_up'); }}>Открыть разбор</button></div></dialog>
  </div>;
}
