// Доменные типы данных API Crucible (без Record<string, any>).
// Для произвольных словарей используется JsonRecord = Record<string, unknown>.
import type {ErrorNote, ErrorSummary, ErrorTagId} from './ErrorLog';
import type {TrackMeta} from './LibraryAtlasModel';
import type {CodeMeta, CodeRunResult} from './CodeEditor';
import type {NumericPartDesc, NumericPartGrade, NumericPartMeta} from './NumericParts';

export type JsonRecord = Record<string, unknown>;

/* ---------- Контент и каталог ---------- */
export interface CatalogTopic {
  id: string;
  title: string;
  section?: string;
  order?: number;
  has_core?: boolean;
  has_theory?: boolean;
  materials: {core?: boolean; theory?: boolean};
  skill_ids?: string[];
  prerequisites?: string[];
  provenance?: {kind?: string};
  role?: 'canonical' | 'digest';
  track_ids?: string[];
  parent_topic_id?: string | null;
  tags?: string[];
  summary?: string;
  chapters?: {id?: string; title: string; slug?: string}[];
}

export interface NumericPartSpec {
  id: string;
  label?: string;
  prompt?: string;
  kind?: 'numeric' | 'proof' | 'text' | string;
  unit?: string;
  placeholder?: string;
  hint?: string;
}

export interface CatalogProblem {
  id: string;
  title: string;
  section: string;
  topic_id?: string;
  level: string;
  primary_skill_id: string;
  skill_title?: string;
  family_id?: string;
  format?: 'proof' | 'numeric' | 'single_choice' | 'code' | string;
  answer_format?: 'proof' | 'numeric' | 'single_choice' | 'code';
  pool?: string;
  content_release_id?: string;
  track_ids?: string[];
  review_obligation_id?: string;
  slot_kind?: string;
  reason?: string;
  choices?: {id: string; label?: string; text?: string}[];
  numeric_parts?: NumericPartSpec[];
  statement?: string;
  code_template?: string;
  language?: string;
  theory_sections?: string[];
}

export interface NextHarderResponse {
  available?: boolean;
  problem?: CatalogProblem | null;
}

export interface Catalog {
  content_release_id: string;
  topics: CatalogTopic[];
  problems: CatalogProblem[];
  tracks?: Record<string, TrackMeta>;
  skills?: {id: string; title?: string; section?: string}[];
}

export interface MaterialPanel {
  id?: string;
  title?: string;
  text: string;
  kind?: string;
  section?: string;
  topic_id?: string;
  release_id?: string;
  locationKey?: string;
  anchor?: string;
  provenance?: {
    source?: string;
    solution_kind?: string;
    [key: string]: unknown;
  };
  slides?: unknown[];
}

/* ---------- Попытки и практика ---------- */
export interface AttemptHelp {
  id?: string;
  kind: string;
  topic_id?: string;
  retracted?: boolean;
  created_at?: string;
}

export interface AttemptPartOutcome {
  part_id?: string;
  verdict?: string;
  outcome?: string;
  label?: string;
  weight?: number;
}

export interface AttemptCodeTest {
  name?: string;
  status: string;
  passed?: boolean;
  input?: string;
  expected?: string;
  actual?: string;
  stdout?: string;
  stderr?: string;
  error?: string;
  time_ms?: number;
  memory_kb?: number;
}

export interface AttemptCodeSubmission {
  id?: string;
  status: string;
  code?: string;
  language?: string;
  passed?: number;
  total?: number;
  tests?: AttemptCodeTest[];
  sample_results?: AttemptCodeTest[];
  compile_error?: string;
  stderr?: string;
  message?: string;
  created_at?: string;
}

export interface AttemptNumericPartResult {
  part_id: string;
  label?: string;
  answer?: string;
  verdict?: string;
  correct?: boolean;
  expected?: string;
  message?: string;
}

export interface AttemptCheckResult {
  verdict?: string;
  status?: string;
  correct?: boolean;
  expected?: string;
  actual?: string;
  message?: string;
  part_results?: AttemptNumericPartResult[];
  tests?: AttemptCodeTest[];
  passed?: number;
  total?: number;
  compile_error?: string;
  stderr?: string;
}

export interface AttemptAutoGrade extends NumericPartGrade, CodeRunResult {
  status?: string;
  overall_status?: string;
  verdict?: string;
  passed?: boolean;
  passed_count?: number;
  total_count?: number;
  format?: string;
  parsed_value?: string;
  expected?: string;
  actual?: string;
  message?: string;
  suggested_verdicts?: Record<string, string>;
}

export interface AttemptProblem extends CatalogProblem {
  content_release_id: string;
  parts: NumericPartDesc[];
  answer_format?: 'proof' | 'numeric' | 'single_choice' | 'code';
  numeric_parts_meta?: NumericPartMeta[];
  numeric_meta?: {unit?: string; unit_hint?: string; placeholder?: string; hint?: string; tolerance?: number; rounding_digits?: number | null; format?: string; [key: string]: unknown};
  provenance?: {source?: string; solution_kind?: string; [key: string]: unknown};
  code_meta?: CodeMeta | null;
  materials?: {core?: boolean; theory?: boolean; [key: string]: unknown};
  theory_sections?: string[];
  hint_count?: number;
  hints_available?: string[];
  has_solution?: boolean;
  has_theory?: boolean;
  has_core?: boolean;
  sample_tests?: {input: string; expected: string}[];
  code_languages?: string[];
  time_limit_ms?: number;
  memory_limit_mb?: number;
  choice_options?: {id: string; label?: string; text?: string}[];
  numeric_tolerance?: number;
}

export interface AttemptReviewItem {
  id: string;
  actor?: string;
  attempt_revision?: number;
  stale?: boolean;
  text: string;
}

export interface AttemptProposal {
  id: string;
  status: string;
  outcome: string;
  reason: string;
}

export interface Attempt {
  id: string;
  revision: number;
  state: 'running' | 'paused' | 'verifying' | 'completed' | 'abandoned' | string;
  problem: AttemptProblem;
  draft?: string;
  answer?: string;
  numeric_answer?: string;
  selected_choice?: string | null;
  selected_option_id?: string | null;
  part_answers?: Record<string, string>;
  code?: string;
  language?: string;
  help?: AttemptHelp[];
  observed_support?: string;
  effective_support?: string;
  override_support?: string | null;
  override_reason?: string | null;
  verdicts?: Record<string, string> | string[];
  part_outcomes?: AttemptPartOutcome[];
  reflection?: string;
  error_tag?: ErrorTagId | null;
  error_rule?: string;
  has_note?: boolean;
  auto_grade?: AttemptAutoGrade | null;
  sample_run?: CodeRunResult | null;
  last_sample_run?: CodeRunResult | null;
  check_result?: AttemptCheckResult | null;
  last_submission?: AttemptCodeSubmission | null;
  submissions?: AttemptCodeSubmission[];
  started_at?: string;
  completed_at?: string | null;
  active_seconds?: number;
  elapsed_seconds?: number;
  unconfirmed_seconds?: number;
  heartbeat_at?: string | null;
  resumed_at?: string | null;
  assessment_context?: string | null;
  support_override_mode?: string | null;
  statement_seen_before_attempt?: boolean | null;
  solution_seen_before_attempt?: boolean | null;
  worked_example_seen_before_attempt?: boolean | null;
  contest_id?: string | null;
  worksheet_id?: string | null;
  handwritten_files?: HandwrittenFile[];
  comments?: {id: string; author?: string; text: string; created_at?: string}[];
  questions?: ReviewQuestion[];
  reviews?: AttemptReviewItem[];
  proposals?: AttemptProposal[];
  open_skill_errors?: ErrorNote[];
  review_obligation_id?: string | null;
  character_operation_id?: string | null;
  slip_recheck?: {passed?: boolean; answer: string; message?: string} | null;
  reward_freshness?: Record<string, boolean | null> | null;
  learning_input_seq?: number;
  support_override_reason?: string | null;
}

export interface AttemptHistoryItem {
  id: string;
  problem_id: string;
  title?: string;
  section?: string;
  level?: string;
  state: string;
  verdicts?: string[];
  effective_support?: string | null;
  has_note?: boolean;
  started_at?: string;
  completed_at?: string | null;
  active_seconds?: number;
  elapsed_seconds?: number;
  primary_skill_id?: string;
  topic_id?: string;
  format?: string;
}

export interface ReviewQuestion {
  id: string;
  revision?: number;
  attempt_id: string;
  problem_id?: string;
  text: string;
  status?: string;
  answer?: string;
  created_at?: string;
  resolved_at?: string | null;
}

export interface PracticeCurrentResponse {
  attempt: Attempt | null;
  learning_input_seq: number;
}

export interface PracticeAttemptsResponse {
  attempts: AttemptHistoryItem[];
}

export interface PracticeReviewQueueResponse {
  questions: ReviewQuestion[];
}

export interface ErrorNotesResponse {
  notes: ErrorNote[];
  summary: ErrorSummary | null;
}

/* ---------- Планировщик и прогресс ---------- */
export interface LearningSettings {
  revision: number;
  timezone: string;
  daily_count?: number;
  daily_new_count?: number;
  daily_review_cap?: number;
  weekly_focus_hours?: number;
  active_track_id?: string;
}

export interface LearningSettingsPatch {
  timezone?: string;
  daily_count?: number;
  daily_new_count?: number;
  daily_review_cap?: number;
  weekly_focus_hours?: number;
}

export interface DailyPlanItem extends CatalogProblem {
  slot_kind?: 'active' | 'review' | 'new' | string;
  reason?: string;
  estimated_minutes?: number[];
}

export interface DailyPlan {
  id: string;
  revision: number;
  date?: string;
  generated_at?: string;
  timezone?: string;
  content_release_id?: string;
  items: DailyPlanItem[];
  preview_reviews?: DailyPlanItem[];
  preview_new?: DailyPlanItem[];
  deferred_reviews?: number;
  remaining_new_count?: number;
  debt_hint?: string | null;
  shortfall_reason?: string | null;
}

export interface TodayResponse {
  plan: DailyPlan | null;
  settings: LearningSettings;
  catalog_available?: boolean;
  completed_today_ids?: string[];
  tracks?: Record<string, TrackMeta>;
}

export interface SkillProgress {
  skill_id: string;
  section?: string;
  state: string;
  due_date?: string | null;
  last_attempt_at?: string | null;
  mastery?: number;
  attempts_count?: number;
  attempt_count?: number;
  weakness?: number;
  streak?: number;
  transfer_confirmed?: boolean;
  families_completed?: number;
  families_required?: number;
}

export interface ProgressResponse {
  pending?: boolean;
  applied_practice_seq: number;
  skills: SkillProgress[];
  tracks?: Record<string, TrackMeta>;
  active_track_id?: string;
  active_minutes?: number;
  summary?: {
    total_skills?: number;
    confirmed?: number;
    review_due?: number;
    [key: string]: unknown;
  };
  streak?: number;
  recent_days?: {date: string; attempts?: number; solved?: number; minutes?: number}[];
}

/* ---------- Персонаж и путь ---------- */
export interface CharacterRank {
  id?: string;
  name: string;
  tier?: number;
}

export interface CharacterUnlockCondition {
  metric: string;
  min?: number;
  target?: number;
  value?: number;
  gte?: number;
  discipline_id?: string;
}

export interface CharacterItem {
  id: string;
  name: string;
  slot?: string;
  rarity?: string;
  set_id?: string;
  set_name?: string;
  set?: string;
  asset_id?: string;
  render_part?: string;
  layer?: string;
  asset?: string;
  icon?: string;
  icon_path?: string;
  tier?: number;
  art_status?: string;
  description?: string;
  lore?: string;
  evidence_recheck?: string;
  requirement_text?: string;
  unlocked?: boolean;
  owned?: boolean;
  equipped?: boolean;
  unlock?: {
    all?: CharacterUnlockCondition[];
  };
}

export interface CharacterSummary {
  level: number;
  xp: number;
  rank: CharacterRank;
  next_level?: {level: number; total_xp: number} | null;
  next_reward?: CharacterItem | null;
  seals?: Record<string, number>;
  metrics?: Record<string, number>;
  daily_checkin?: {
    date: string;
    claimed_today: boolean;
    streak?: number;
    dates?: string[];
  } | null;
  streak?: number;
  chronicles?: number;
  checkins_by_date?: Record<string, boolean>;
  checkin_dates?: string[];
}

export interface CharacterLoadout {
  revision: number;
  slots: Record<string, string | null>;
}

export interface CharacterPreferencesData {
  revision?: number;
  preferences?: {
    rpg_visible?: boolean;
    focus_mode?: boolean;
    [key: string]: unknown;
  };
}

export interface CharacterCatalogData {
  items: CharacterItem[];
  sets?: {id: string; name: string}[];
}

export interface CharacterManifestDependency {
  pass?: string;
  path: string;
  layer?: string;
  image?: HTMLImageElement;
}

export interface CharacterManifestPart {
  status?: string;
  rig_id?: string;
  path: string;
  hide_base_path?: string | null;
  layer?: string;
  allowed_base_regions?: string[];
  dependencies?: CharacterManifestDependency[];
}

export interface CharacterManifest {
  rig_id?: string;
  manifest_version?: string | number;
  base: {
    status?: string;
    path: string;
    width?: number;
    height?: number;
    region_masks: {
      hand_right_neutral: string;
      hand_left_neutral: string;
      [key: string]: string;
    };
  };
  assets: Record<string, {parts?: Record<string, CharacterManifestPart>}>;
}

export interface CharacterInventoryData {
  items: CharacterItem[];
  total: number;
}

export interface CharacterPathVolume {
  id: string;
  name: string;
  discipline_id: string;
}

export interface CharacterPathSeal {
  current_qualified?: boolean;
  status?: string;
}

export interface CharacterPathTrial {
  id: string;
  seal: string;
  discipline_id?: string;
  problem_count: number;
  min_score: number;
  min_C_fraction: number;
  requires_E?: number;
  requires_R?: number;
  suggested_minutes?: number;
}

export interface CharacterPathData {
  volumes: CharacterPathVolume[];
  trials?: CharacterPathTrial[];
  seals: Record<string, CharacterPathSeal>;
}

export interface CharacterJournalEntry {
  id: string;
  kind?: string;
  delta: number;
  created_at: string;
  title?: string;
  reason?: string;
  items?: string[];
}

export interface CharacterJournalChapter {
  id: string;
  title: string;
  text?: string;
}

export interface CharacterJournalData {
  entries?: CharacterJournalEntry[];
  items?: CharacterJournalEntry[];
  chapters?: CharacterJournalChapter[];
}

export interface CharacterOperationBreakdown {
  difficulty?: string;
  base_xp?: number;
  verdict_mult?: number;
  support_mult?: number;
  is_note_bonus?: boolean;
  candidate_xp?: number;
  primary_candidate_xp?: number;
  is_repeat?: boolean;
  mode?: string;
  previous_best?: number;
  new_best?: number;
  repeat_award?: number;
  applied_delta?: number;
}

export interface CharacterOperation {
  correlation: string;
  status: string;
  delta: number;
  items: string[];
  breakdown?: CharacterOperationBreakdown | null;
}

export interface CharacterData {
  summary?: CharacterSummary;
  catalog?: CharacterCatalogData;
  preferences?: CharacterPreferencesData;
  inventory?: CharacterInventoryData;
  path?: CharacterPathData;
  journal?: CharacterJournalData;
  loadout?: CharacterLoadout;
}

/* ---------- Контесты ---------- */
export interface ContestProblemItem {
  problem_id: string;
  ordinal?: number;
  title?: string;
  section?: string;
  level?: string;
  format?: string;
  statement?: string;
  answer?: string;
  draft?: string;
  code?: string;
  language?: string;
  selected_choice?: string | null;
  part_answers?: Record<string, string>;
  choices?: {id: string; label?: string; text?: string}[];
  choice_options?: {id: string; label?: string; text?: string}[];
  numeric_parts?: NumericPartSpec[];
  parts?: {id: string; label?: string; prompt?: string; kind?: string}[];
  sample_tests?: {input: string; expected: string}[];
  sample_result?: AttemptCodeSubmission | null;
  status?: string;
  verdict?: string;
  verdicts?: Record<string, string>;
  reflection?: string;
  score?: number;
  max_score?: number;
  attempt_id?: string | null;
  check_result?: AttemptCheckResult | null;
  code_template?: string;
}

export interface ContestAnswerEntry {
  problem_id?: string;
  active_problem_id?: string;
  elapsed_delta_seconds?: number;
  draft?: string;
  numeric_answer?: string;
  selected_option_id?: string | null;
  code?: string;
  sample_run?: CodeRunResult | null;
  last_sample_run?: CodeRunResult | null;
  updated_at?: string;
}

export interface ContestResultItem {
  problem_id: string;
  title?: string;
  section?: string;
  level?: string;
  answer_format?: string;
  status?: string;
  verdict?: string;
  attempt_id?: string | null;
  passed?: boolean;
  time_spent_seconds?: number;
  self_review?: {verdicts: Record<string, string>; reflection: string};
  grade?: AttemptAutoGrade;
}

export interface ContestResults {
  score_percent: number;
  auto_scored_count: number;
  auto_passed_count: number;
  passed_threshold?: boolean | null;
  items: ContestResultItem[];
}

export interface Contest {
  id: string;
  revision: number;
  title: string;
  state: 'running' | 'finished' | 'abandoned' | string;
  active_problem_id?: string | null;
  track_id?: string | null;
  content_release_id?: string;
  started_at?: string;
  deadline_at: string;
  finished_at?: string | null;
  duration_minutes?: number;
  pass_threshold_percent?: number | null;
  score_percent?: number | null;
  passed?: boolean | null;
  recorded_to_learning?: boolean;
  problems: AttemptProblem[];
  answers?: Record<string, ContestAnswerEntry>;
  results?: ContestResults | null;
  items?: ContestProblemItem[];
}

export interface ContestsListResponse {
  contests: Contest[];
  active_contest: Contest | null;
}

/* ---------- Рукописные листы (Handwritten) ---------- */
export interface HandwrittenFile {
  id?: string;
  filename?: string;
  pages?: number;
  created_at?: string;
}

export interface WorksheetItem {
  id: string;
  item_id?: string;
  ordinal: number;
  problem_id: string;
  title: string;
  section?: string;
  level?: string;
  attempt_id?: string | null;
  status?: string;
  pages?: number[];
  verdicts?: Record<string, string>;
  parts?: {id: string; label?: string}[];
}

export interface WorksheetRecord {
  id: string;
  worksheet_id?: string;
  item_id?: string;
  created_at?: string;
  snapshot: {
    plan_id?: string;
    revision?: number;
    date?: string;
    items: WorksheetItem[];
  };
  items?: WorksheetItem[];
}

export interface WorksheetImportRecord {
  id: string;
  worksheet_id?: string;
  status?: string;
  created_at?: string;
  filename?: string;
  pages_count?: number;
  items?: WorksheetItem[];
}

/* ---------- Экспорт ---------- */
export interface ExportJob {
  id?: string;
  job_id?: string;
  status: 'queued' | 'running' | 'ready' | 'failed' | string;
  download_url?: string;
}
