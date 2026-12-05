// Сгенерировано scripts/generate_web_contracts.py из OpenAPI сервисов. Не редактировать вручную.
// Типы описывают тела команд; command_id добавляет send(), поэтому используйте CommandBody<T>.

export type CommandBody<T> = Omit<T, 'command_id'>;

export declare namespace Content {
  interface AssessmentBinding {
    variant_id: string;
    publication_version: string;
    problem_ids: Array<string>;
  }
  interface Campaign {
    schema_version?: 1;
    publication_version: string;
    content_release_id: string;
    volumes: Record<string, VolumeBinding>;
    units: Record<string, UnitBinding>;
    problems: Record<string, ProblemBinding>;
    assessments: Record<string, AssessmentBinding>;
    training_family_ids?: Array<string>;
  }
  interface CampaignPublication {
    command_id: string;
    expected_revision: number;
    campaign: Campaign;
  }
  interface ProblemBinding {
    volume_id?: string | null;
    discipline_id: "LA" | "CA" | "PR" | "DS" | "OD";
    family_id: string;
    reward_equivalence_id: string;
    rubric_version: string;
    mapping_version: string;
    content_version: string;
    difficulty: "A" | "B" | "C";
    pool: "train" | "campaign_holdout";
  }
  interface Publication {
    command_id: string;
    bundle: Record<string, unknown>;
  }
  interface UnitBinding {
    volume_id: string;
    content_version: string;
    unit_kind: "theory_section" | "core" | "lab" | "volume_final_check";
  }
  interface VolumeBinding {
    theory_section_ids?: Array<string>;
    core_id?: string | null;
    lab_id?: string | null;
    final_check_id?: string | null;
    diagnostic_id?: string | null;
    diagnostic_version?: string | null;
  }
}

export declare namespace Practice {
  interface AddReadingTime {
    command_id: string;
    day: string;
    seconds: number;
  }
  interface Archive {
    command_id: string;
    expected_revision: number;
    confirmed: true;
  }
  interface AssessmentCompletion {
    command_id: string;
    expected_revision: number;
    publication_version: string;
    attempt_ids: Array<string>;
    revoked?: boolean;
    reason?: string;
  }
  interface AssessmentCorrection {
    command_id: string;
    expected_revision: number;
    part_outcomes: Array<MainPart>;
    reflection?: string;
    freshness?: Record<string, boolean | null> | null;
    effective_support?: "closed_book" | "with_theory" | "with_hint" | "saw_solution" | null;
    support_override_reason?: string;
    admin_password?: string | null;
    error_tag?: "wrong_method" | "theory_gap" | "missing_step" | "careless" | "misread" | "edge_case" | "off_by_one" | "complexity_tle" | null;
    error_rule?: string;
    resolved_error_ids?: Array<string>;
    reason: string;
  }
  interface CheckAttempt {
    command_id: string;
    expected_revision: number;
    scope?: "sample" | "submit";
    numeric_answer?: string | null;
    selected_option_id?: string | null;
    code?: string | null;
  }
  interface CodeSubmission {
    command_id: string;
    expected_revision: number;
    code: string;
  }
  interface Command {
    command_id: string;
  }
  interface Complete {
    command_id: string;
    expected_revision: number;
    part_outcomes: Array<MainPart>;
    reflection?: string;
    freshness?: Record<string, boolean | null> | null;
    effective_support?: "closed_book" | "with_theory" | "with_hint" | "saw_solution" | null;
    support_override_reason?: string;
    admin_password?: string | null;
    error_tag?: "wrong_method" | "theory_gap" | "missing_step" | "careless" | "misread" | "edge_case" | "off_by_one" | "complexity_tle" | null;
    error_rule?: string;
    resolved_error_ids?: Array<string>;
  }
  interface Confirm {
    command_id: string;
    expected_revision: number;
    items: Array<string>;
    reviewed?: boolean;
  }
  interface ContestSampleRun {
    command_id: string;
    expected_revision: number;
    problem_id: string;
    code: string;
  }
  interface ContestSelfReview {
    command_id: string;
    expected_revision: number;
    verdicts: Record<string, "correct" | "minor_gap" | "computation_slip" | "partial" | "incorrect" | "reviewed" | "unfinished">;
    reflection?: string;
  }
  interface CreateTheoryNote {
    command_id: string;
    topic_id: string;
    material_kind: "core" | "theory";
    content_release_id?: string | null;
    chapter_index: number;
    chapter_title?: string;
    scope: "phrase" | "chapter";
    quote?: string;
    prefix?: string;
    suffix?: string;
    start_offset?: number | null;
    end_offset?: number | null;
    tone?: "gold" | "azure" | "emerald" | "vermilion";
    note?: string;
  }
  interface CustomRun {
    command_id: string;
    expected_revision: number;
    code: string;
    custom_input?: string | null;
    custom_args_json?: string | null;
  }
  interface Daily {
    command_id: string;
    plan_id: string;
    expected_revision: number;
    plan_date: string;
    content_release_id: string;
    items: Array<PlanItem>;
  }
  interface DeleteTheoryNote {
    command_id: string;
    expected_revision: number;
  }
  interface EvidenceCompletion {
    command_id: string;
    expected_revision: number;
    publication_version: string;
    answers?: Record<string, string>;
    prediction?: string;
    run?: Record<string, unknown> | null;
    explanation?: string;
    revoked?: boolean;
    reason?: string;
  }
  interface FinishContest {
    command_id: string;
    expected_revision: number;
    record_to_learning?: boolean;
  }
  interface Help {
    command_id: string;
    expected_revision: number;
    kind: "h1" | "h2" | "h3" | "solution" | "core" | "theory" | "tutoring" | "translation";
    topic_id?: string | null;
    theory_release_id?: string | null;
  }
  interface Login {
    password: string;
  }
  interface MainPart {
    part_id: string;
    outcome?: "independent" | "assisted" | "reviewed" | "unfinished" | null;
    verdict?: "correct" | "minor_gap" | "computation_slip" | "partial" | "incorrect" | "reviewed" | "unfinished" | null;
    quality?: number | null;
  }
  interface PaperComplete {
    command_id: string;
    expected_revision: number;
    part_outcomes: Array<MainPart>;
    reflection?: string;
    freshness?: Record<string, boolean | null> | null;
    effective_support?: "closed_book" | "with_theory" | "with_hint" | "saw_solution" | null;
    support_override_reason?: string;
    admin_password?: string | null;
    error_tag?: "wrong_method" | "theory_gap" | "missing_step" | "careless" | "misread" | "edge_case" | "off_by_one" | "complexity_tle" | null;
    error_rule?: string;
    resolved_error_ids?: Array<string>;
    outside_help: boolean;
    attempt_revision?: number | null;
  }
  interface PaperHelp {
    command_id: string;
    expected_revision: number;
    kind: "h1" | "h2" | "h3" | "solution" | "core" | "theory";
  }
  interface Patch {
    command_id: string;
    expected_revision: number;
    draft?: string | null;
    state?: "running" | "paused" | "abandoned" | null;
    timer_mode?: "solving" | "theory" | "assisted" | null;
  }
  interface PlanItem {
    id: string;
    review_obligation_id?: string | null;
  }
  interface Proposal {
    command_id: string;
    expected_revision: number;
    outcome: "independent" | "assisted" | "reviewed" | "unfinished";
    reason: string;
  }
  interface Question {
    command_id: string;
    expected_revision: number;
    text: string;
  }
  interface Recheck {
    command_id: string;
    expected_revision: number;
    numeric_answer: string;
  }
  interface ResetTheoryCode {
    command_id: string;
    expected_revision: number;
  }
  interface Resolve {
    command_id: string;
    expected_revision: number;
    status: "open" | "needs_followup" | "resolved";
  }
  interface Review {
    command_id: string;
    expected_revision: number;
    text: string;
  }
  interface RevisionCommand {
    command_id: string;
    expected_revision: number;
  }
  interface RunTheoryCode {
    code: string;
    stdin_text?: string;
    time_limit_ms?: number;
  }
  interface SaveTheoryCode {
    command_id: string;
    expected_revision: number;
    code: string;
    stdin_text?: string;
    last_run?: Record<string, unknown> | null;
  }
  interface Single {
    command_id: string;
    expected_revision?: 0;
    problem_id: string;
    content_release_id: string;
    attempt_id?: string | null;
  }
  interface Start {
    command_id: string;
    problem_id: string;
    content_release_id: string;
    assessment_blueprint_id?: string | null;
    campaign_publication?: string | null;
    review_obligation_id?: string | null;
  }
  interface StartContest {
    command_id: string;
    track_id?: string | null;
    title?: string;
    content_release_id: string;
    problem_ids: Array<string>;
    duration_minutes?: number;
    pass_threshold_percent?: number | null;
  }
  interface Submit {
    command_id: string;
    expected_revision: number;
    mode?: "submit" | "give_up";
  }
  interface UpdateContestAnswer {
    command_id: string;
    expected_revision: number;
    problem_id?: string | null;
    active_problem_id?: string | null;
    draft?: string | null;
    numeric_answer?: string | null;
    selected_option_id?: string | null;
    code?: string | null;
    elapsed_delta_seconds?: number;
  }
  interface UpdateErrorNote {
    command_id: string;
    expected_revision: number;
    error_tag?: "wrong_method" | "theory_gap" | "missing_step" | "careless" | "misread" | "edge_case" | "off_by_one" | "complexity_tle" | null;
    rule_text?: string | null;
    status?: "open" | "closed" | null;
  }
  interface UpdateTheoryNote {
    command_id: string;
    expected_revision: number;
    note?: string | null;
    tone?: "gold" | "azure" | "emerald" | "vermilion" | null;
  }
  interface WorksheetsPart {
    command_id: string;
    expected_revision: number;
    pages: Record<string, string | null>;
  }
}

export declare namespace Learning {
  interface Plan {
    command_id: string;
    refresh?: boolean;
    expected_revision?: number | null;
  }
  interface Settings {
    command_id: string;
    expected_revision: number;
    timezone: string;
    daily_count?: number | null;
    daily_new_count?: number | null;
    daily_review_cap?: number | null;
    active_track_id?: string | null;
    apply_track_defaults?: boolean;
    weekly_focus_hours?: 5 | 10 | 15 | 20 | null;
  }
}

export declare namespace Reports {
  interface Command {
    command_id: string;
  }
  interface Daily {
    command_id: string;
    plan_id: string;
    expected_revision: number;
  }
}

export declare namespace Character {
  interface Collection {
    command_id: string;
    expected_revision: number;
    positions: Array<string | null>;
  }
  interface Command {
    command_id: string;
  }
  interface Loadout {
    command_id: string;
    expected_revision: number;
    slots: Record<string, string | null>;
  }
  interface Preferences {
    command_id: string;
    expected_revision: number;
    rpg_visible: boolean;
    focus_mode: boolean;
    pinned_reward?: string | null;
  }
}
