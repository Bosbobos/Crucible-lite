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
import {ERROR_TAG_LABELS} from './ErrorLog';
import type {ErrorTagId} from './ErrorLog';
import {copyPlainText} from './latexCopy';
import {LatexGuidePanel} from './LatexGuidePanel';
import {AttemptSummaryCard} from './AttemptSummaryCard';
import {CodeEditor} from './CodeEditor';
import {expectVerdict, hintReveal, useAwaitSpark, useVerdictMotion} from './lib/motion/events';
import {PRACTICE_WIDTH, useLayoutWidth} from './WidthControl';
import {allPartsFilled, formatPartAnswers, NumericPartAnswers, NumericPartResults, NumericPartsFields} from './NumericParts';
import type {NumericPartDesc, NumericPartMeta} from './NumericParts';
import type {Attempt, AttemptAutoGrade, AttemptHelp, CatalogProblem, CharacterItem, CharacterLoadout, CharacterOperation, CharacterSummary, JsonRecord, MaterialPanel, NextHarderResponse, ReviewQuestion, SkillProgress} from './domainTypes';

export const SUPPORT_LABELS: Record<string, string> = {
  closed_book: 'Без опоры',
  with_theory: 'С теорией',
  with_hint: 'С подсказкой',
  saw_solution: 'Смотрел решение',
};

export const VERDICT_LABELS: Record<string, string> = {
  correct: 'Верно',
  minor_gap: 'Мелкий пробел',
  computation_slip: 'Ошибка в вычислении',
  partial: 'Частично',
  incorrect: 'Неверно',
  reviewed: 'Разобрал решение',
  unfinished: 'Не закончил',
};

// «Ошибка в вычислении» выбирается только через перепроверку исправленного ответа.
export const VERDICT_OPTIONS = Object.entries(VERDICT_LABELS).filter(([value]) => value !== 'computation_slip').map(([value, label]) => ({value, label}));

const FRESHNESS_KEYS = [
  ['statement_seen_before_attempt', 'Раньше видел это условие'],
  ['solution_seen_before_attempt', 'Раньше видел его решение'],
  ['worked_example_seen_before_attempt', 'Раньше разбирал этот пример'],
] as const;

export function FreshnessBar({
  freshness,
  showSealHint,
  onSetAll,
  onSetKey,
}: {
  freshness: Record<string, boolean | null>;
  showSealHint?: boolean;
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
    {showSealHint && mode === 'unknown' && (
      <p className="freshness-hint">Отметьте «Задача была новой для меня», если хотите, чтобы попытка засчиталась в печати испытаний.</p>
    )}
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

const AUTO_STATUS: Record<string, string> = {AC: 'все тесты пройдены', WA: 'неверный ответ', TLE: 'превышено время', MLE: 'превышена память', RE: 'ошибка выполнения', CE: 'ошибка компиляции', correct: 'верно', incorrect: 'неверно', partial: 'частично'};

export function AutoGradeBanner({grade, parts = []}: {grade?: AttemptAutoGrade | null; parts?: NumericPartDesc[]}) {
  const ref = useRef<HTMLElement>(null);
  // вердикт, пришедший в ответ на «Проверить ответ», проступает «Надписью»; открытая заново попытка — без анимации
  useVerdictMotion(ref, '.auto-grade-head strong', grade ? !!grade.passed : null);
  return grade ? (
    <section ref={ref} className={'auto-grade-banner ' + (grade.passed ? 'is-pass' : 'is-fail')} role="status">
      <div className="auto-grade-head">
        <strong title={grade.overall_status || undefined}>{grade.passed ? '✓' : '✕'} Автопроверка: {(grade.overall_status && AUTO_STATUS[grade.overall_status]) || (grade.passed ? 'верно' : 'неверно')}{grade.part_results && ` · пунктов верно: ${grade.passed_count} из ${grade.total_count}`}</strong>
        <span>Вердикт: {(grade.verdict && VERDICT_LABELS[grade.verdict]) || grade.verdict}</span>
      </div>
      {grade.format === 'numeric' && grade.parsed_value != null && (
        <p>Введённое значение: <code>{String(grade.parsed_value)}</code></p>
      )}
      {grade.format === 'numeric' && grade.part_results && <NumericPartResults grade={grade} parts={parts}/>}
      {grade.format === 'code' && grade.total_count != null && (
        <p>
          Тесты: {grade.passed_count} / {grade.total_count}
          {(grade.hidden_summary?.total_count ?? 0) > 0 && ` (скрытых: ${grade.hidden_summary?.passed_count}/${grade.hidden_summary?.total_count})`}
          {typeof grade.max_elapsed_ms === 'number' && ` · макс. ${grade.max_elapsed_ms} мс`}
        </p>
      )}
    </section>
  ) : null;
}

const SLIP_RULE_IDEAS = [
  'сверять след и определитель с суммой и произведением собственных значений',
  'подставлять найденный ответ обратно в уравнение',
  'проверять частный случай: x = 0, x = 1, единичная матрица',
];

function SlipRecheck({attempt, busy, onRecheck}: {attempt: Attempt; busy: boolean; onRecheck: (answer: string) => void}) {
  const meta: NumericPartMeta[] | undefined = attempt.problem.numeric_parts_meta;
  const failed = meta ? Object.entries(attempt.auto_grade?.part_results || {}).filter(([, r]) => !(r as {passed?: boolean}).passed).map(([pid]) => pid) : [];
  // По пунктам: исправляются только неверные, верные уходят на перепроверку как были.
  const [answer, setAnswer] = useState(() => meta ? attempt.draft || '' : '');
  const last = attempt.slip_recheck;
  const shown = (raw: string) => meta ? formatPartAnswers(raw, meta, attempt.problem.parts).replace(/\n/g, '; ') : raw;
  const ready = meta ? allPartsFilled(answer, meta) && answer !== attempt.draft : !!answer.trim();
  if (last?.passed) return (
    <section className="slip-recheck is-pass" role="status">
      <strong>✓ Исправленный ответ {shown(last.answer)} прошёл перепроверку — засчитано как ошибка в вычислении.</strong>
      <p className="muted">Метод засчитан частично: серия не растёт, повтор через 3 дня; печати точности нет. Запишите ниже проверку, которая поймала бы ошибку, например: {SLIP_RULE_IDEAS.join('; ')}.</p>
    </section>
  );
  return (
    <section className="slip-recheck" aria-label="Ошибка в вычислении">
      <p><strong>Метод верный, ошиблись в счёте?</strong> Найдите ошибку по эталону и введите исправленный ответ — он будет перепроверен.</p>
      {meta ? <>
        <NumericPartsFields meta={meta} parts={attempt.problem.parts} value={answer} onChange={setAnswer} only={failed}/>
        <div className="slip-recheck-row"><button type="button" disabled={busy || !ready} onClick={() => onRecheck(answer)}>Перепроверить</button></div>
      </> : <div className="slip-recheck-row">
        <input type="text" inputMode="decimal" value={answer} onChange={event => setAnswer(event.target.value)} placeholder="Исправленный ответ" aria-label="Исправленный ответ"/>
        <button type="button" disabled={busy || !answer.trim()} onClick={() => onRecheck(answer.trim())}>Перепроверить</button>
      </div>}
      {last && !last.passed && <p className="muted" role="status">✕ {shown(last.answer)} — снова неверно. Это не ошибка в вычислении: проверьте метод.</p>}
    </section>
  );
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
  parts: NumericPartDesc[];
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
  returnLabel?: string;
  readerLocation?: JsonRecord;
  pending: boolean;
  skillState?: SkillProgress | null;
  verdicts: Record<string, string>;
  effectiveSupport: string;
  overrideReason: string;
  adminPassword: string;
  errorTag: ErrorTagId | null;
  errorRule: string;
  resolvedErrorIds: string[];
  solutionText: string;
  nextHarder?: NextHarderResponse | null;
  beforeSummary?: CharacterSummary | null;
  afterSummary?: CharacterSummary | null;
  opResult?: CharacterOperation | null;
  loadout?: CharacterLoadout | null;
  catalogItems: CharacterItem[];
  rpgVisible: boolean;
  nextDaily?: {problem: CatalogProblem | null; label: string} | null;
  onStartNext?: () => void;
  freshness: Record<string, boolean | null>;
  reflection: string;
  question: string;
  restore?: {draft: string; revision?: number} | null;
  updatedTheory?: {topicId: string; kind: 'core' | 'theory'; anchor?: string; releaseId?: string; prefer?: boolean} | null;
  trackDigest?: {topicId: string; title: string; kind: 'core' | 'theory'; releaseId?: string} | null;
  activeTrackBadge?: string;
  handwriting?: ReactNode;
  onDraft: (v: string) => void;
  onSave: () => void;
  onPause: () => void;
  onHelp: (kind: string, topicId?: string, anchor?: string, atlasLeaf?: undefined, theoryReleaseId?: string) => void;
  onCloseMaterial: () => void;
  onSubmit: (mode: 'submit' | 'give_up') => void;
  onCheck: (payload: {scope: 'sample' | 'submit'; numeric_answer?: string; selected_option_id?: string; code?: string}) => void;
  onRecheck: (answer: string) => void;
  onRunSamples: (code: string) => void;
  onLoadSolution: () => void;
  codeJudge?: {
    path: string;
    request: <T = any>(path: string, method?: string, body?: object, signal?: AbortSignal) => Promise<T>;
    mutate: <T = any>(suffix: string, body: JsonRecord) => Promise<T>;
  };
  onFinish: () => void;
  onAbandon: () => void;
  onToday: () => void;
  onVerdict: (partId: string, verdict: string) => void;
  onEffectiveSupport: (v: string) => void;
  onOverrideReason: (v: string) => void;
  onAdminPassword: (v: string) => void;
  onErrorTag: (v: ErrorTagId | null) => void;
  onErrorRule: (v: string) => void;
  onToggleResolvedError: (id: string) => void;
  onSetFreshnessAll: (next: Record<string, boolean | null>) => void;
  onFreshness: (key: string, value: boolean | null) => void;
  onReflection: (v: string) => void;
  onQuestion: (v: string) => void;
  onAddQuestion: () => void;
  onResolve: (item: ReviewQuestion) => void;
  onApprove: (id: string) => void;
  onRestore: () => void;
  onKeepServer: () => void;
  onCorrect: (reason: string) => Promise<void> | void;
  onStartHarder: (problem: CatalogProblem) => void;
  onOpenInventory: (slot?: string) => void;
  dayProgress?: {closed: number; total: number} | null;
  onAddRule?: (rule: string) => void;
  embeddedNavigation?: boolean;
}

export function Workspace({
  attempt, draft, saveState, active, verifying, visible, busy, panel, materialPending,
  returnLabel, readerLocation, pending, skillState, verdicts, effectiveSupport, overrideReason, adminPassword,
  errorTag, errorRule, resolvedErrorIds, solutionText, nextHarder,
  beforeSummary, afterSummary, opResult, loadout, catalogItems, rpgVisible, nextDaily, onStartNext,
  freshness, reflection, question, restore, updatedTheory, trackDigest, activeTrackBadge, handwriting,
  onDraft, onSave, onPause, onHelp, onCloseMaterial, onSubmit, onCheck, onRecheck, onRunSamples, onLoadSolution, codeJudge,
  onFinish, onAbandon, onToday, onVerdict, onEffectiveSupport, onOverrideReason, onAdminPassword,
  onErrorTag, onErrorRule, onToggleResolvedError, onSetFreshnessAll, onFreshness, onReflection, onQuestion,
  onAddQuestion, onResolve, onApprove, onRestore, onKeepServer, onCorrect, onStartHarder, onOpenInventory,
  dayProgress, onAddRule,
  embeddedNavigation = false,
}: WorkspaceProps) {
  const [editorMode, setEditorMode] = useState<EditorMode>(() => attempt.state === 'verifying' ? 'preview' : preferredEditorMode());
  const [editingSupport, setEditingSupport] = useState(false);
  const [autoVerdictEdited, setAutoVerdictEdited] = useState(false);
  const [confirmSolution, setConfirmSolution] = useState(false);
  const [confirmGiveUp, setConfirmGiveUp] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const [correctionReason, setCorrectionReason] = useState('');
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
  const answerFormat: 'proof' | 'numeric' | 'single_choice' | 'code' = attempt.problem.answer_format || 'proof';
  const numericParts: NumericPartMeta[] | undefined = answerFormat === 'numeric' ? attempt.problem.numeric_parts_meta : undefined;
  // Пункты без поля ответа (вывод, доказательство) оцениваются самопроверкой даже после автопроверки.
  const selfCheckedParts: NumericPartDesc[] = numericParts ? attempt.problem.parts.filter(p => !numericParts.some(m => m.part_id === p.id)) : [];
  const answerReady = numericParts ? allPartsFilled(draft, numericParts) : !!draft.trim();
  const mineText = numericParts ? formatPartAnswers(draft, numericParts, attempt.problem.parts) : draft;
  const [scratchNotes, setScratchNotes] = useState('');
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
  const resources = useRef<HTMLElement>(null);
  const discussion = useRef<HTMLDetailsElement>(null);
  const solutionDialog = useRef<HTMLDialogElement>(null);
  const giveUpDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setEditorMode(attempt.state === 'verifying' || attempt.state === 'completed' ? 'preview' : preferredEditorMode());
    setEditingSupport(false);
    prevStateRef.current = attempt.state;
  }, [attempt.id]);
  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = attempt.state;
    if (attempt.state !== prev) {
      setEditingSupport(false);
    }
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
  useEffect(() => { setCorrecting(false); }, [attempt.revision]);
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
  const splitActive = editorMode === 'split' && !reading && answerFormat === 'proof';
  const editor = answerFormat === 'code' ? (
    <CodeEditor
      key={attempt.id}
      value={draft}
      onChange={onDraft}
      readOnly={!active}
      codeMeta={attempt.problem.code_meta}
      sampleRun={attempt.last_sample_run}
      autoGrade={attempt.auto_grade}
      busy={busy}
      onRunSamples={active && onRunSamples ? () => onRunSamples(draft) : undefined}
      judge={codeJudge}
      onFinishCode={active ? () => onSubmit('submit') : undefined}
    />
  ) : answerFormat === 'numeric' ? (
    <section className="draft notebook interactive-answer-box" aria-label="Числовой ответ">
      <div className="notebook-header">
        <h2>Числовой ответ</h2>
        <span className={'save-state ' + saveState} role="status">{saveState === 'saved' ? '✓ ' : ''}{saveLabels[saveState]}</span>
      </div>
      {numericParts ? <>
        <NumericPartsFields meta={numericParts} parts={attempt.problem.parts} value={draft} onChange={onDraft} disabled={!active}/>
        {selfCheckedParts.length > 0 && <p className="muted numeric-parts-note">Остальные пункты проверите сами по эталону после проверки ответа.</p>}
      </> : <>
      {attempt.problem.numeric_meta && (
        <p className="muted">
          {attempt.problem.numeric_meta.rounding_digits !== null && attempt.problem.numeric_meta.rounding_digits !== undefined
            ? `Округление: до ${attempt.problem.numeric_meta.rounding_digits} знака после точки. `
            : ''}
          {attempt.problem.numeric_meta.unit_hint || ''}
        </p>
      )}
      <label>
        Ваш ответ
        <input
          type="text"
          inputMode="decimal"
          disabled={!active}
          value={draft}
          onChange={event => onDraft(event.target.value)}
          placeholder="Например: 50, 50.15 или 11/36"
        />
      </label>
      </>}
      <details className="interactive-scratchpad">
        <summary>Черновик выкладок (локально)</summary>
        <MathEditor value={scratchNotes} onChange={setScratchNotes} readOnly={!active} />
      </details>
    </section>
  ) : answerFormat === 'single_choice' ? (
    <section className="draft notebook interactive-answer-box" aria-label="Выбор ответа">
      <div className="notebook-header">
        <h2>Вариант ответа</h2>
        <span className={'save-state ' + saveState} role="status">{saveState === 'saved' ? '✓ ' : ''}{saveLabels[saveState]}</span>
      </div>
      <div className="choice-card-list" role="radiogroup" aria-label="Варианты ответа">
        {(attempt.problem.choice_options || []).map(opt => {
          const selected = draft.trim() === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={!active}
              className={'choice-answer-card' + (selected ? ' is-selected' : '')}
              onClick={() => onDraft(opt.id)}
            >
              <span className="choice-answer-mark" aria-hidden="true">{selected ? '●' : '○'}</span>
              <span><MathText text={opt.text || opt.label || opt.id} inline /></span>
            </button>
          );
        })}
      </div>
      <details className="interactive-scratchpad">
        <summary>Черновик выкладок (локально)</summary>
        <MathEditor value={scratchNotes} onChange={setScratchNotes} readOnly={!active} />
      </details>
    </section>
  ) : (
    <DraftEditor draft={draft} onChange={onDraft} saveState={saveState} active={active} onSave={onSave} mode={editorMode} setMode={selectEditorMode} allowSplit={!reading}/>
  );

  const overrideChanged = effectiveSupport !== observedSupport;
  const needsAdmin = overrideChanged && ((observedSupport === 'saw_solution' && effectiveSupport !== 'saw_solution') || !!attempt.assessment_context);
  const hasErrorVerdict = attempt.problem.parts.some(p => ['minor_gap', 'computation_slip', 'partial', 'incorrect', 'reviewed'].includes(verdicts[p.id] || 'correct'));
  const hasCleanVerdict = attempt.problem.parts.some(p => ['correct', 'minor_gap'].includes(verdicts[p.id] || 'correct'));
  // Быстрый путь: вердикт уже вынесла автопроверка (число, выбор, код) — эталон и правка вердикта свёрнуты.
  const autoChecked = !!attempt.auto_grade && answerFormat !== 'proof' && !correcting && !selfCheckedParts.length;
  const verificationBlocked = busy
    || (overrideChanged && !overrideReason.trim())
    || (needsAdmin && !adminPassword)
    || (correcting && !correctionReason.trim());

  return <div
    className={'study-workspace' + (reading ? ' desk-reading' : '') + (splitActive ? ' desk-split' : '')}
    data-custom-width={practiceWidth.isCustom ? 'true' : undefined}
    style={practiceWidth.isCustom ? ({'--practice-width': practiceWidth.value + 'px'} as CSSProperties) : undefined}
  >
    {!embeddedNavigation && <nav className="workspace-navigation" aria-label="Выход из задачи" hidden={reading}>
      <button className="back-button" onClick={onToday}>{returnLabel || '← К плану'}</button>
      <span>Рабочее место</span>
    </nav>}
    {restore && <div className="alert">Есть локальный черновик, который отличается от серверного.<button onClick={onRestore}>Восстановить в редактор</button><button onClick={onKeepServer}>Оставить серверную запись</button></div>}
    <div className="desk-frame">
    <header className="workspace-heading" hidden={reading}>
      <div className="desk-title">
        <div className="workspace-meta"><Emblem/><span>{sectionNames[attempt.problem.section] || attempt.problem.section} · Испытание <span className="workspace-meta-id">{attempt.problem.id}</span></span></div>
        <h1><MathText text={attempt.problem.title} inline/></h1>
      </div>
      <div className="timer"><AttemptClock attempt={attempt} visible={visible && !reading}/>{active && <button aria-label={attempt.state === 'running' ? 'Пауза' : 'Продолжить таймер'} onClick={onPause}>{attempt.state === 'running' ? 'Ⅱ' : '▶'}</button>}{(attempt.unconfirmed_seconds ?? 0) > 1 && <details><summary>Перерыв не учтён</summary><p>{Math.floor((attempt.unconfirmed_seconds ?? 0) / 60)} мин {Math.round((attempt.unconfirmed_seconds ?? 0) % 60)} с не включены во время.</p></details>}<small>{attempt.state === 'completed' ? 'Завершена' : attempt.state === 'verifying' ? 'На сверке' : attempt.state === 'paused' ? 'На паузе' : 'Время попытки'}</small></div>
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
        <section className="statement problem-paper"><div className="paper-heading"><h2>Условие</h2><div className="paper-heading-actions"><button type="button" className="copy-latex-button" aria-label="Скопировать условие в LaTeX" title="Скопировать всё условие в формате LaTeX" onClick={() => void copyStatement()}>{copiedStatement ? '✓ Скопировано' : 'Копировать LaTeX'}</button>{splitActive && <button type="button" className="statement-collapse-button" aria-expanded={!statementCollapsed} onClick={() => setStatementCollapsed(value => !value)}>{statementCollapsed ? 'Показать условие' : 'Свернуть условие'}</button>}<MaterialInfo label="О задаче" metadata={{ID: attempt.problem.id, Навык: attempt.problem.primary_skill_id, Уровень: attempt.problem.level, Источник: attempt.problem.provenance, Публикация: attempt.problem.content_release_id}}/></div></div>{!(splitActive && statementCollapsed) && <MathText text={attempt.problem.statement || ''}/>}</section>
        <section ref={resources} className="study-resources" aria-labelledby="workspace-resources">
          <div className="resource-heading"><h2 id="workspace-resources">Подсказки и материалы</h2>{helped && <span className="help-badge">{SUPPORT_LABELS[observedSupport]}</span>}</div>
          {!hintCount && <p className="missing-material">Авторские подсказки для этой задачи отсутствуют.</p>}
          <div className="hint-buttons">{[['h1', '1'], ['h2', '2'], ['h3', '3']].slice(0, hintCount).map(([kind, number]) => <button key={kind} aria-label={'Подсказка ' + number} disabled={busy} onClick={() => openHelp(kind)}>{number === '1' ? 'Подсказка 1' : number}</button>)}</div>
          <div ref={hintBlock} className="inline-hint">{panel && /^Подсказка [123]$/.test(panel.title || '') && <section><div className="section-heading"><h3>{panel.title}</h3><button aria-label="Закрыть подсказку" onClick={onCloseMaterial}>×</button></div><MathText text={panel.text}/></section>}</div><div className="resource-links">{trackDigest && <button disabled={busy} onClick={() => { returnScroll.current = window.scrollY; onHelp(trackDigest.kind, trackDigest.topicId, undefined, undefined, trackDigest.releaseId); window.scrollTo({top: 0}); }}><span>{activeTrackBadge || 'Выжимка трека'} · {trackDigest.title}</span><span>↗</span></button>}{theoryKind ? <button disabled={busy} onClick={openTheory}><span>Теория по теме{!!materials.widget && <small>Есть лаборатория</small>}</span><span>↗</span></button> : (!trackDigest && <p className="missing-material">Теория по теме ещё не добавлена</p>)}<button disabled={busy} onClick={() => openHelp('tutoring')}><span>Разбор с агентом</span><span>↗</span></button></div>
          <details className="solution-disclosure"><summary>Готовое решение</summary><p>{verifying || attempt.state === 'completed' ? 'Решение доступно для сверки без влияния на опору.' : 'Открытие готового решения во время попытки фиксируется как просмотр решения.'}</p><button disabled={busy} onClick={() => verifying || attempt.state === 'completed' ? openHelp('solution') : setConfirmSolution(true)}>Открыть решение</button></details>
        </section>
        </div>
      </div>
      <div className="solution-column">
        <div className="mobile-resource-shortcuts" hidden={reading}>{theoryKind && <button disabled={busy} onClick={openTheory}>Теория по теме ↗</button>}<button onClick={() => resources.current?.scrollIntoView({behavior: 'smooth', block: 'start'})}>Подсказки ↓</button></div>
        {editor}
        {handwriting && <div className="workspace-handwriting" hidden={reading}>{handwriting}</div>}
      </div>
    </div>

    {active && <div className="attempt-actions" hidden={reading}>
      <div className="attempt-actions-secondary">
        <button onClick={() => { const thread = discussion.current; if (thread) { thread.open = true; thread.querySelector('textarea')?.focus(); } }}>Задать вопрос</button>
        <button className="quiet" disabled={busy} onClick={() => setConfirmGiveUp(true)}>Не смог решить…</button>
      </div>
      <span className="desk-motto">Свет не заменяет доказательства.</span>
      {answerFormat === 'proof' ? (
        <button ref={checkSpark.ref} className="primary" disabled={busy} onClick={() => {checkSpark.arm(); onSubmit('submit');}}>Сдать на проверку <span aria-hidden="true">→</span></button>
      ) : answerFormat !== 'code' && (
        <button
          ref={checkSpark.ref}
          className="primary"
          disabled={busy || !answerReady}
          onClick={() => {
            if (!onCheck) return;
            checkSpark.arm();
            expectVerdict(); // вердикт придёт ответом на это нажатие и проступит «Надписью»
            onCheck(answerFormat === 'numeric' ? {scope: 'submit', numeric_answer: draft} : {scope: 'submit', selected_option_id: draft});
          }}
        >
          Проверить ответ <span aria-hidden="true">→</span>
        </button>
      )}
    </div>}

    {(verifying || correcting) && <div ref={completion} className={'card completion verify-panel' + (autoChecked ? ' is-auto' : '')}>
      <div className="section-heading">
        <h2>{correcting ? 'Исправление самооценки' : autoChecked ? 'Итог автопроверки' : 'Самопроверка решения'}</h2>
        {correcting && <button className="text-button" onClick={() => setCorrecting(false)}>Вернуться к карточке</button>}
      </div>

      <AutoGradeBanner grade={attempt.auto_grade} parts={attempt.problem.parts}/>
      {!!attempt.auto_grade && !correcting && answerFormat === 'numeric' && onRecheck && attempt.auto_grade?.format === 'numeric' && !attempt.auto_grade?.passed && !attempt.assessment_context
        && <SlipRecheck attempt={attempt} busy={busy} onRecheck={onRecheck}/>}
      {/* Автопроверка уже вынесла вердикт: эталон и ручная правка доступны, но не обязательны. */}
      {autoChecked ? <details className="verify-optional">
        <summary>Сравнить с эталоном</summary>
        <SolutionComparison mine={mineText.trim() ? (numericParts ? <NumericPartAnswers raw={draft} meta={numericParts} parts={attempt.problem.parts}/> : <MathText text={mineText} spaciousMath/>) : null}
          emptyLabel="Ответ не сохранён в черновике."
          solutionText={solutionText} busy={busy} onLoadSolution={onLoadSolution}/>
      </details> : <SolutionComparison mine={mineText.trim() ? (numericParts ? <NumericPartAnswers raw={draft} meta={numericParts} parts={attempt.problem.parts}/> : <MathText text={mineText} spaciousMath/>) : null}
        emptyLabel="Черновик пуст — сверка с решением на бумаге."
        solutionText={solutionText} busy={busy} onLoadSolution={onLoadSolution}/>}

      {autoChecked ? <details className="verify-optional" open={autoVerdictEdited || undefined}>
        <summary>Вердикт: {attempt.problem.parts.map(part => VERDICT_LABELS[verdicts[part.id] || 'correct']).join(' · ')} · изменить</summary>
        <PartVerdicts parts={attempt.problem.parts} verdicts={verdicts} defaultVerdict="correct" onVerdict={(id, value) => {setAutoVerdictEdited(true); onVerdict(id, value);}}/>
      </details> : <PartVerdicts parts={attempt.problem.parts} verdicts={verdicts} defaultVerdict="correct" onVerdict={onVerdict}/>}

      <FreshnessBar
        freshness={freshness}
        showSealHint={effectiveSupport === 'closed_book' && hasCleanVerdict}
        onSetAll={onSetFreshnessAll}
        onSetKey={onFreshness}
      />

      <div className="support-bar">
        <div className="support-summary">
          <span>
            Опора во время попытки: <strong>{SUPPORT_LABELS[observedSupport]}</strong>
            {overrideChanged && <> → <strong>{SUPPORT_LABELS[effectiveSupport]}</strong></>}
          </span>
          <button type="button" className="text-button" onClick={() => setEditingSupport(!editingSupport)}>
            {editingSupport ? 'Скрыть' : 'Изменить'}
          </button>
        </div>

        {(editingSupport || overrideChanged) && <div className="support-override-editor">
          <ChoiceButtons
            label="Итоговая опора"
            value={effectiveSupport}
            onChange={onEffectiveSupport}
            options={Object.entries(SUPPORT_LABELS).map(([value, label]) => ({value, label}))}
          />
          {overrideChanged && <>
            <label>
              Почему автоматическая опора не отражает реальность?
              <input
                value={overrideReason}
                onChange={event => onOverrideReason(event.target.value)}
                placeholder="Например: открыл теорию случайно, нужный приём вспомнил сам"
                required
              />
            </label>
            {needsAdmin && <div className="admin-override-box">
              <strong>Режим владельца (Admin Mode)</strong>
              <p>Переопределение просмотренного решения или контрольного комплекта требует пароля владельца.</p>
              <label>
                Пароль владельца
                <input
                  type="password"
                  autoComplete="current-password"
                  value={adminPassword}
                  onChange={event => onAdminPassword(event.target.value)}
                  required
                />
              </label>
            </div>}
          </>}
        </div>}
      </div>

      {(attempt.open_skill_errors?.length ?? 0) > 0 && <div className="open-errors-check">
        <h3>Открытые ошибки по этому навыку</h3>
        {(attempt.open_skill_errors || []).map(item => (
          <label className="open-error-item" key={item.id}>
            <input
              type="checkbox"
              checked={resolvedErrorIds.includes(item.id)}
              onChange={() => onToggleResolvedError(item.id)}
            />
            <span>
              {item.error_tag && <strong>{ERROR_TAG_LABELS[item.error_tag as ErrorTagId]} · </strong>}
              {item.rule_text ? <MathText text={item.rule_text} inline/> : 'Без правила'}
              <small> — избежал сегодня, закрыть ошибку</small>
            </span>
          </label>
        ))}
      </div>}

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
        <p className="muted">Правило или заметка к неверному решению засчитывается в прогресс.</p>
      </div>}

      <ReflectionField reflection={reflection} onReflection={onReflection}/>
      {correcting && <label>Причина исправления<input value={correctionReason} onChange={e => setCorrectionReason(e.target.value)} required/></label>}
      <button ref={finishSpark.ref} className="primary" disabled={verificationBlocked} onClick={() => {finishSpark.arm(); if (correcting) onCorrect(correctionReason); else onFinish();}}>
        {correcting ? 'Подтвердить исправление' : autoChecked ? 'Подтвердить и получить опыт' : 'Подтвердить проверку'} <span aria-hidden="true">→</span>
      </button>
    </div>}

    {attempt.state === 'completed' && !correcting && (
      <div ref={summaryRef} className="summary-stage">
        <AttemptSummaryCard
          attempt={attempt}
          skillState={skillState}
          pending={pending}
          beforeSummary={beforeSummary}
          afterSummary={afterSummary}
          opResult={opResult}
          loadout={loadout}
          catalogItems={catalogItems || []}
          rpgVisible={rpgVisible !== false}
          nextHarder={nextHarder}
          nextDaily={nextDaily}
          busy={busy}
          onToday={onToday}
          onCorrect={() => { setCorrecting(true); if (!solutionText) onLoadSolution(); }}
          onStartHarder={onStartHarder}
          onStartNext={onStartNext}
          onOpenInventory={onOpenInventory}
          dayProgress={dayProgress}
          onAddRule={onAddRule}
        />
      </div>
    )}
    </div>
    {active && <details className="abandon"><summary>Прервать попытку</summary><p>Черновик сохранится. Результат не попадёт в оценку навыка.</p><button disabled={busy} onClick={onAbandon}>Прервать без оценки</button></details>}
    <details ref={discussion} className="discussion" open={attempt.state === 'completed' || attempt.state === 'verifying' ? true : undefined}><summary><span>Вопросы и разбор</span><small>{attempt.questions?.length || 0} вопросов · {attempt.reviews?.length || 0} комментариев</small></summary><div className="discussion-body">
      <div className="question-compose"><h2>Вопрос к этой попытке</h2><label>Что осталось непонятно?<textarea aria-label="Вопрос по попытке" value={question} onChange={event => onQuestion(event.target.value)} placeholder="Укажите шаг или утверждение, которое хотите разобрать"/></label><button disabled={busy || !question.trim()} onClick={onAddQuestion}>Сохранить вопрос</button></div>
      <div className="discussion-history">{attempt.questions?.map(item => <div key={item.id} className="question"><MathText text={item.text}/><small>{item.status === 'resolved' ? 'Закрыт' : 'Открыт'}</small>{item.status !== 'resolved' && <button onClick={() => onResolve(item)}>Понял, закрыть вопрос</button>}</div>)}{attempt.reviews?.map(review => <article className="review" key={review.id}><small>{review.actor} · редакция {review.attempt_revision}{review.stale ? ' · относится к прошлой редакции' : ''}</small><MathText text={review.text}/></article>)}{attempt.proposals?.filter(proposal => proposal.status === 'pending').map(proposal => <div className="proposal" key={proposal.id}><strong>Предложение: {VERDICT_LABELS[proposal.outcome] || proposal.outcome}</strong><MathText text={proposal.reason}/><button disabled={busy} onClick={() => onApprove(proposal.id)}>Подтвердить исправление</button></div>)}</div>
    </div></details>
    <dialog ref={solutionDialog} aria-labelledby="solution-title" className="confirm-dialog" onCancel={() => setConfirmSolution(false)} onClick={event => { if (event.target === event.currentTarget) setConfirmSolution(false); }}><h2 id="solution-title">Открыть готовое решение?</h2><p>Для активной попытки это будет отмечено как просмотр готового решения. Если вы хотите свериться со своим решением, лучше нажмите «Сдать на проверку».</p><div className="button-row"><button autoFocus onClick={() => setConfirmSolution(false)}>Вернуться к задаче</button><button className="primary" onClick={() => { setConfirmSolution(false); openHelp('solution'); }}>Открыть</button></div></dialog>
    <dialog ref={giveUpDialog} aria-labelledby="give-up-title" className="confirm-dialog" onCancel={() => setConfirmGiveUp(false)} onClick={event => { if (event.target === event.currentTarget) setConfirmGiveUp(false); }}><h2 id="give-up-title">Завершить попытку и открыть разбор?</h2><p>Черновик будет заморожен, а попытка отметится как просмотр готового решения.</p><div className="button-row"><button autoFocus onClick={() => setConfirmGiveUp(false)}>Вернуться к задаче</button><button className="primary" onClick={() => { setConfirmGiveUp(false); onSubmit('give_up'); }}>Открыть разбор</button></div></dialog>
  </div>;
}
