// Доменные типы данных API Crucible (без Record<string, any>).
// Для произвольных словарей используется JsonRecord = Record<string, unknown>.
import type {ErrorTagId} from './studyLabels';

export type JsonRecord = Record<string, unknown>;

/* ---------- Контент и каталог ---------- */
export interface CatalogTopic {
  id: string;
  title: string;
  materials: {core?: boolean; theory?: boolean};
  skill_ids?: string[];
  prerequisites?: string[];
  provenance?: {kind?: string};
  role?: 'canonical' | 'digest';
}

export interface CatalogProblem {
  id: string;
  title: string;
  section: string;
  topic_id?: string;
  level: string;
  primary_skill_id: string;
  skill_title?: string;
  pool?: string;
  content_release_id?: string;
  statement?: string;
  hint_count?: number;
  theory_sections?: string[];
}

export interface Catalog {
  content_release_id: string;
  topics: CatalogTopic[];
  problems: CatalogProblem[];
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
  kind: string;
  topic_id?: string;
  retracted?: boolean;
}

export interface AttemptPart {
  id: string;
  title?: string;
  label?: string;
}

export interface AttemptPartOutcome {
  part_id?: string;
  verdict?: string;
  outcome?: string;
}

export interface AttemptProblem extends CatalogProblem {
  content_release_id: string;
  parts: AttemptPart[];
  materials?: {core?: boolean; theory?: boolean};
}

export interface Attempt {
  id: string;
  revision: number;
  state: 'running' | 'paused' | 'verifying' | 'completed' | 'abandoned' | string;
  problem: AttemptProblem;
  draft?: string;
  help?: AttemptHelp[];
  observed_support?: string;
  effective_support?: string;
  part_outcomes?: AttemptPartOutcome[];
  reflection?: string;
  error_tag?: ErrorTagId | null;
  error_rule?: string;
  started_at?: string;
  completed_at?: string | null;
  active_seconds?: number;
  heartbeat_at?: string | null;
  freshness?: Record<string, boolean | null> | null;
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
}

export interface PracticeCurrentResponse {
  attempt: Attempt | null;
}

export interface PracticeAttemptsResponse {
  attempts: AttemptHistoryItem[];
}

/* ---------- План дня ---------- */
export interface DailyPlanItem extends CatalogProblem {
  slot_kind?: string;
  reason?: string;
  estimated_minutes?: number[];
}

export interface DailyPlan {
  id: string;
  revision: number;
  generated_at?: string;
  timezone?: string;
  items: DailyPlanItem[];
  preview_new?: DailyPlanItem[];
}

export interface TodayResponse {
  catalog_available?: boolean;
  settings: {revision: number; timezone: string};
  plan?: DailyPlan | null;
}
