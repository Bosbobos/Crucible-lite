// Сгенерировано scripts/generate_web_contracts.py из OpenAPI сервисов. Не редактировать вручную.
// Типы описывают тела команд (CommandBody<T>) и JSON-ответы HTTP-эндпоинтов (Responses).

export type CommandBody<T> = Omit<T, 'command_id'>;

export declare namespace Content {
  interface AssessmentBinding {
    variant_id: string;
    publication_version: string;
    problem_ids: Array<string>;
  }
  interface AssessmentMetadataResponse {
    blueprint_id: string;
    weights?: Array<number>;
    problems?: Record<string, unknown>;
    content_release_id: string;
    problem_ids?: Array<string>;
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
  interface CampaignMetadataResponse {
    publication_version?: string | null;
    content_release_id?: string | null;
    problems?: Record<string, unknown>;
    units?: Record<string, unknown>;
    volumes?: Record<string, unknown>;
    assessments?: Record<string, unknown>;
  }
  interface CampaignPublication {
    command_id: string;
    expected_revision: number;
    campaign: Campaign;
  }
  interface CampaignPublishedResponse {
    publication_version: string;
    revision: number;
    sha256: string;
  }
  interface CatalogProblem {
    id: string;
    title: string;
    primary_skill_id: string;
    problem_family_id: string;
    level: string;
    pool: string;
    topic_id: string;
    section: string;
    estimated_minutes: number;
    answer_format?: string;
    skill_title: string;
    family_reviewed?: boolean;
    daily_eligible?: boolean;
    theory_sections?: Array<string>;
    materials: TopicMaterials;
  }
  interface CatalogResponse {
    content_release_id: string;
    catalog_seq: number;
    problems?: Array<CatalogProblem>;
    topics?: Array<CatalogTopic>;
    tracks?: Record<string, unknown>;
  }
  interface CatalogTopic {
    id: string;
    title: string;
    materials: TopicMaterials;
    skill_ids?: Array<string>;
    prerequisites?: Array<string>;
    provenance?: Record<string, unknown>;
    role?: string;
    track_ids?: Array<string>;
  }
  interface DiagnosticsResponse {
    pending_outbox: number;
    oldest_pending_seconds?: number | null;
  }
  interface EvidenceMetadataResponse {
    kind: string;
    binding: Record<string, unknown>;
    metadata: Record<string, unknown>;
    content_release_id: string;
  }
  interface HelloResponse {
    message: string;
  }
  interface LiveResponse {
    service: string;
    status: string;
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
  interface ProblemDetailResponse {
    id: string;
    title: string;
    primary_skill_id: string;
    problem_family_id: string;
    level: string;
    pool: string;
    topic_id: string;
    section: string;
    estimated_minutes: number;
    answer_format?: string;
    skill_title: string;
    family_reviewed?: boolean;
    daily_eligible?: boolean;
    theory_sections?: Array<string>;
    materials: TopicMaterials;
    content_release_id: string;
    statement: string;
    parts?: Array<Record<string, unknown>>;
    prerequisites?: Array<string>;
    revision?: number | string | null;
    provenance?: Record<string, unknown>;
    hint_count?: number;
    reward_metadata?: Record<string, unknown>;
    numeric_meta?: Record<string, unknown> | null;
    numeric_parts_meta?: Array<Record<string, unknown>> | null;
    choice_options?: Array<Record<string, unknown>> | null;
    code_meta?: Record<string, unknown> | null;
  }
  interface ProtectedContentResponse {
    kind: string;
    text?: string | null;
    problem_id?: string | null;
    answer_format?: string | null;
    parts?: Array<Record<string, unknown>> | null;
    numeric_check?: Record<string, unknown> | null;
    numeric_parts?: Array<Record<string, unknown>> | null;
    choice_options?: Array<Record<string, unknown>> | null;
    choice_correct_id?: string | null;
    code_spec?: Record<string, unknown> | null;
    test_suite_sha256?: string | null;
    content_release_id?: string | null;
  }
  interface Publication {
    command_id: string;
    bundle: Record<string, unknown>;
  }
  interface PublishReleaseResponse {
    release_id: string;
    catalog_seq: number;
    problems?: number | null;
    existing?: boolean | null;
  }
  interface ReadyCapabilities {
    own_database: boolean;
    broker_required_for_local_writes: boolean;
  }
  interface ReadyResponse {
    status: string;
    capabilities: ReadyCapabilities;
  }
  interface TopicDetailResponse {
    id: string;
    title: string;
    content_release_id: string;
    section: string;
    text: string | Record<string, unknown>;
    widget?: string | Record<string, unknown> | null;
    provenance?: Record<string, unknown>;
    role?: string;
    track_ids?: Array<string>;
    prerequisites?: Array<TopicPrerequisite>;
  }
  interface TopicMaterials {
    core: boolean;
    theory: boolean;
    widget?: string | Record<string, unknown> | null;
  }
  interface TopicPrerequisite {
    id: string;
    title: string;
    kind: string;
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
  interface Responses {
    "POST /api/v1/content/campaign-publications": CampaignPublishedResponse;
    "GET /api/v1/content/catalog": CatalogResponse;
    "GET /api/v1/content/problems/{problem_id}": ProblemDetailResponse;
    "POST /api/v1/content/releases": PublishReleaseResponse;
    "GET /api/v1/content/topics/{topic_id}/{section}": TopicDetailResponse;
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
  interface AssessmentSavedResponse {
    id: string;
    revision: number;
    saved: boolean;
    character_operation_id?: string | null;
  }
  interface AttemptListResponse {
    attempts?: Array<AttemptSummaryItem>;
    limit: number;
    offset: number;
    has_more: boolean;
    total: number;
  }
  interface AttemptResponse {
    id: string;
    revision: number;
    state: string;
    problem?: Record<string, unknown>;
    draft?: string;
    help?: Array<Record<string, unknown>>;
    part_outcomes?: Array<Record<string, unknown>>;
    active_seconds?: number;
    observed_support?: string | null;
    effective_support?: string | null;
    support_override_mode?: string | null;
    support_override_reason?: string | null;
    reflection?: string | null;
    error_tag?: string | null;
    error_rule?: string | null;
    started_at?: string | null;
    submitted_at?: string | null;
    completed_at?: string | null;
    learning_input_seq?: number | null;
    reviews?: Array<Record<string, unknown>> | null;
    questions?: Array<Record<string, unknown>> | null;
    proposals?: Array<Record<string, unknown>> | null;
  }
  interface AttemptSummaryItem {
    id: string;
    state: string;
    problem_id?: string | null;
    title?: string | null;
    section?: string;
    level?: string;
    effective_support?: string | null;
    verdicts?: Array<string | null>;
    active_seconds?: number;
    has_note?: boolean;
    completed_at?: string | null;
  }
  interface AuthSessionResponse {
    csrf: string;
    profile_id: string;
    demo_profile?: boolean;
  }
  interface CheckAttempt {
    command_id: string;
    expected_revision: number;
    scope?: "sample" | "submit";
    numeric_answer?: string | null;
    selected_option_id?: string | null;
    code?: string | null;
  }
  interface CheckAttemptResponse {
    attempt: AttemptResponse;
    run?: Record<string, unknown> | null;
    solution?: Record<string, unknown> | null;
    auto_grade?: Record<string, unknown> | null;
    open_skill_errors?: Array<Record<string, unknown>> | null;
  }
  interface CodeSubmission {
    command_id: string;
    expected_revision: number;
    code: string;
  }
  interface CodeSubmissionListResponse {
    items?: Array<CodeSubmissionResponse>;
    next_before?: string | null;
  }
  interface CodeSubmissionResponse {
    id: string;
    submission_id?: string | null;
    attempt_id?: string | null;
    status: string;
    result?: Record<string, unknown> | null;
    code?: string | null;
    created_at?: string | null;
    finished_at?: string | null;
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
  interface ContestResponse {
    id: string;
    status?: string | null;
    state?: string | null;
    revision: number;
    track_id?: string | null;
    contest_id?: string | null;
    title?: string | null;
    problems?: Array<Record<string, unknown>>;
    drafts?: Record<string, unknown>;
    results?: Record<string, unknown> | null;
    started_at?: string | null;
    finished_at?: string | null;
  }
  interface ContestSampleRun {
    command_id: string;
    expected_revision: number;
    problem_id: string;
    code: string;
  }
  interface ContestSampleRunResponse {
    contest: ContestResponse;
    run: Record<string, unknown>;
  }
  interface ContestSelfReview {
    command_id: string;
    expected_revision: number;
    verdicts: Record<string, "correct" | "minor_gap" | "computation_slip" | "partial" | "incorrect" | "reviewed" | "unfinished">;
    reflection?: string;
  }
  interface ContestSolutionResponse {
    kind?: string | null;
    text?: string | null;
  }
  interface ContestsListResponse {
    active_contest?: ContestResponse | null;
    contests?: Array<ContestResponse>;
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
  interface CurrentAttemptResponse {
    attempt?: AttemptResponse | null;
    learning_input_seq?: number;
  }
  interface CustomCodeRunResponse {
    ok: boolean;
    status: string;
    stdout?: string;
    stderr?: string;
    elapsed_ms?: number | null;
    error_type?: string | null;
    error_message?: string | null;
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
  interface DiagnosticsResponse {
    pending_outbox: number;
    oldest_pending_seconds?: number | null;
  }
  interface ErrorNoteResponse {
    id: string;
    attempt_id: string;
    problem_id: string;
    skill_id: string;
    section: string;
    error_tag?: string | null;
    rule_text?: string;
    status: string;
    created_at?: string | null;
    closed_at?: string | null;
    closed_by_attempt_id?: string | null;
    revision: number;
  }
  interface ErrorNotesListResponse {
    notes?: Array<ErrorNoteResponse>;
    summary: ErrorNotesSummary;
    limit: number;
    offset: number;
    has_more: boolean;
    total: number;
  }
  interface ErrorNotesSummary {
    days: number;
    by_tag?: Record<string, number>;
    untagged?: number;
    total?: number;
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
  interface HelloResponse {
    message: string;
  }
  interface Help {
    command_id: string;
    expected_revision: number;
    kind: "h1" | "h2" | "h3" | "solution" | "core" | "theory" | "tutoring" | "translation";
    topic_id?: string | null;
    theory_release_id?: string | null;
  }
  interface HelpAttemptResponse {
    attempt: AttemptResponse;
    material?: Record<string, unknown>;
  }
  interface LearningFactsSnapshotResponse {
    practice_seq: number;
    facts?: Array<Record<string, unknown>>;
  }
  interface LiveResponse {
    service: string;
    status: string;
  }
  interface Login {
    password: string;
  }
  interface LogoutResponse {
    logged_out: boolean;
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
  interface PracticeSnapshotResponse {
    practice_seq: number;
    attempts?: Array<Record<string, unknown>>;
    theory_notes?: Array<Record<string, unknown>>;
    theory_code_blocks?: Array<Record<string, unknown>>;
    reading_time?: Array<Record<string, unknown>>;
    error_notes?: Array<Record<string, unknown>>;
  }
  interface Proposal {
    command_id: string;
    expected_revision: number;
    outcome: "independent" | "assisted" | "reviewed" | "unfinished";
    reason: string;
  }
  interface ProposalCreatedResponse {
    proposal_id: string;
    status: string;
  }
  interface Question {
    command_id: string;
    expected_revision: number;
    text: string;
  }
  interface QuestionCreatedResponse {
    question_id: string;
  }
  interface QuestionResolvedResponse {
    status: string;
    revision: number;
  }
  interface ReadingTimeDaysResponse {
    days?: Record<string, number>;
  }
  interface ReadingTimeEntryResponse {
    day: string;
    seconds: number;
  }
  interface ReadyCapabilities {
    own_database: boolean;
    broker_required_for_local_writes: boolean;
  }
  interface ReadyResponse {
    status: string;
    capabilities: ReadyCapabilities;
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
  interface ReviewCreatedResponse {
    review_id: string;
    stale: boolean;
  }
  interface ReviewQueueItem {
    id: string;
    attempt_id: string;
    text: string;
    status: string;
    revision?: number | null;
    created_at?: string | null;
  }
  interface ReviewQueueResponse {
    questions?: Array<ReviewQueueItem>;
    limit: number;
    offset: number;
    has_more: boolean;
    total: number;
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
  interface SubmitAttemptResponse {
    attempt: AttemptResponse;
    solution?: Record<string, unknown> | null;
    open_skill_errors?: Array<Record<string, unknown>>;
  }
  interface TheoryCodeBlockResponse {
    topic_id: string;
    material_kind: string;
    block_id: string;
    code: string;
    stdin_text?: string;
    last_run?: Record<string, unknown> | null;
    revision: number;
    created_at?: string | null;
    updated_at?: string | null;
  }
  interface TheoryCodeListResponse {
    blocks?: Array<TheoryCodeBlockResponse>;
  }
  interface TheoryCodeResetResponse {
    deleted: boolean;
    topic_id: string;
    material_kind: string;
    block_id: string;
  }
  interface TheoryCodeRunResponse {
    run: Record<string, unknown>;
  }
  interface TheoryNoteDeletedResponse {
    deleted: boolean;
    id: string;
  }
  interface TheoryNoteResponse {
    id: string;
    topic_id: string;
    material_kind: string;
    content_release_id?: string | null;
    chapter_index?: number | null;
    chapter_title?: string | null;
    scope: string;
    quote?: string | null;
    prefix?: string | null;
    suffix?: string | null;
    start_offset?: number | null;
    end_offset?: number | null;
    tone?: string | null;
    note?: string;
    revision: number;
    created_at?: string | null;
    updated_at?: string | null;
  }
  interface TheoryNotesListResponse {
    notes?: Array<TheoryNoteResponse>;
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
  interface WorksheetArchiveResponse {
    archived: boolean;
  }
  interface WorksheetImportResponse {
    id: string;
    revision: number;
    state: string;
    pages?: Array<Record<string, unknown>>;
    warnings?: Array<string>;
  }
  interface WorksheetImportSummaryResponse {
    id: string;
    created_at?: string | null;
    page_count?: number;
    state?: string | null;
  }
  interface WorksheetItemDetailResponse {
    id: string;
    worksheet_id: string;
    ordinal: number;
    problem_id: string;
    content_release_id: string;
    revision: number;
    attachment?: Record<string, unknown> | null;
  }
  interface WorksheetManifestResponse {
    id: string;
    date: string;
    items?: Array<Record<string, unknown>>;
  }
  interface WorksheetPaperHelpResponse {
    material: Record<string, unknown>;
    item: WorksheetItemDetailResponse;
  }
  interface WorksheetPaperSubmitResponse {
    item: WorksheetItemDetailResponse;
    solution: Record<string, unknown>;
  }
  interface WorksheetSingleResponse {
    worksheet_id: string;
    item_id: string;
  }
  interface WorksheetViewResponse {
    id: string;
    source: string;
    snapshot?: Record<string, unknown>;
    issued_at?: string | null;
    items?: Array<Record<string, unknown>>;
  }
  interface WorksheetsPart {
    command_id: string;
    expected_revision: number;
    pages: Record<string, string | null>;
  }
  interface Responses {
    "POST /api/v1/practice/assessments/{blueprint_id}/results": AssessmentSavedResponse;
    "GET /api/v1/practice/attempts": AttemptListResponse;
    "POST /api/v1/practice/attempts": AttemptResponse;
    "GET /api/v1/practice/attempts/{attempt_id}": AttemptResponse;
    "PATCH /api/v1/practice/attempts/{attempt_id}": AttemptResponse;
    "PATCH /api/v1/practice/attempts/{attempt_id}/assessment": AttemptResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/check": CheckAttemptResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/code-run-custom": CustomCodeRunResponse;
    "GET /api/v1/practice/attempts/{attempt_id}/code-submissions": CodeSubmissionListResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/code-submissions": CodeSubmissionResponse;
    "GET /api/v1/practice/attempts/{attempt_id}/code-submissions/{submission_id}": CodeSubmissionResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/complete": AttemptResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/help": HelpAttemptResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/proposals": ProposalCreatedResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/questions": QuestionCreatedResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/recheck": CheckAttemptResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/reviews": ReviewCreatedResponse;
    "POST /api/v1/practice/attempts/{attempt_id}/submit": SubmitAttemptResponse;
    "POST /api/v1/practice/auth/login": AuthSessionResponse;
    "POST /api/v1/practice/auth/logout": LogoutResponse;
    "GET /api/v1/practice/auth/session": AuthSessionResponse;
    "GET /api/v1/practice/contests": ContestsListResponse;
    "POST /api/v1/practice/contests": ContestResponse;
    "GET /api/v1/practice/contests/{contest_id}": ContestResponse;
    "PATCH /api/v1/practice/contests/{contest_id}": ContestResponse;
    "POST /api/v1/practice/contests/{contest_id}/abandon": ContestResponse;
    "POST /api/v1/practice/contests/{contest_id}/finish": ContestResponse;
    "PATCH /api/v1/practice/contests/{contest_id}/problems/{problem_id}/self-review": ContestResponse;
    "GET /api/v1/practice/contests/{contest_id}/problems/{problem_id}/solution": ContestSolutionResponse;
    "POST /api/v1/practice/contests/{contest_id}/sample-run": ContestSampleRunResponse;
    "GET /api/v1/practice/current": CurrentAttemptResponse;
    "GET /api/v1/practice/error-notes": ErrorNotesListResponse;
    "PATCH /api/v1/practice/error-notes/{note_id}": ErrorNoteResponse;
    "POST /api/v1/practice/learning-evidence/{unit_id}": AssessmentSavedResponse;
    "POST /api/v1/practice/proposals/{proposal_id}/approve": AttemptResponse;
    "PATCH /api/v1/practice/questions/{question_id}": QuestionResolvedResponse;
    "GET /api/v1/practice/reading-time": ReadingTimeDaysResponse;
    "POST /api/v1/practice/reading-time": ReadingTimeEntryResponse;
    "GET /api/v1/practice/review-queue": ReviewQueueResponse;
    "GET /api/v1/practice/theory-code": TheoryCodeListResponse;
    "POST /api/v1/practice/theory-code/run": TheoryCodeRunResponse;
    "PUT /api/v1/practice/theory-code/{topic_id}/{material_kind}/{block_id}": TheoryCodeBlockResponse;
    "POST /api/v1/practice/theory-code/{topic_id}/{material_kind}/{block_id}/reset": TheoryCodeResetResponse;
    "GET /api/v1/practice/theory-notes": TheoryNotesListResponse;
    "POST /api/v1/practice/theory-notes": TheoryNoteResponse;
    "PATCH /api/v1/practice/theory-notes/{note_id}": TheoryNoteResponse;
    "POST /api/v1/practice/theory-notes/{note_id}/delete": TheoryNoteDeletedResponse;
    "GET /api/v1/practice/worksheets": Array<WorksheetViewResponse>;
    "GET /api/v1/practice/worksheets/attempt/{attempt_id}": WorksheetItemDetailResponse | null;
    "GET /api/v1/practice/worksheets/imports": Array<WorksheetImportSummaryResponse>;
    "POST /api/v1/practice/worksheets/imports": WorksheetImportResponse;
    "GET /api/v1/practice/worksheets/imports/{import_id}": WorksheetImportResponse;
    "POST /api/v1/practice/worksheets/imports/{import_id}/confirm": WorksheetImportResponse;
    "GET /api/v1/practice/worksheets/imports/{import_id}/original": unknown;
    "PUT /api/v1/practice/worksheets/imports/{import_id}/page-map": WorksheetImportResponse;
    "GET /api/v1/practice/worksheets/imports/{import_id}/pages/{index}": unknown;
    "GET /api/v1/practice/worksheets/items/{item_id}": WorksheetItemDetailResponse;
    "POST /api/v1/practice/worksheets/items/{item_id}/complete": AttemptResponse;
    "GET /api/v1/practice/worksheets/items/{item_id}/handwriting": unknown;
    "POST /api/v1/practice/worksheets/items/{item_id}/handwriting/archive": WorksheetArchiveResponse;
    "POST /api/v1/practice/worksheets/items/{item_id}/help": WorksheetPaperHelpResponse;
    "POST /api/v1/practice/worksheets/items/{item_id}/submit": WorksheetPaperSubmitResponse;
    "POST /api/v1/practice/worksheets/single": WorksheetSingleResponse;
    "GET /api/v1/practice/worksheets/{worksheet_id}": WorksheetViewResponse;
  }
}

export declare namespace Learning {
  interface DailyPlanResponse {
    id: string;
    revision: number;
    date?: string | null;
    content_release_id?: string | null;
    items?: Array<Record<string, unknown>>;
    preview_reviews?: Array<Record<string, unknown>>;
    preview_new?: Array<Record<string, unknown>>;
    deferred_reviews?: number;
    debt_hint?: boolean;
    remaining_new_count?: number;
    generated_at?: string | null;
    source_revisions?: Record<string, unknown>;
    settings_revision?: number | null;
  }
  interface DiagnosticsResponse {
    pending_outbox: number;
    oldest_pending_seconds?: number | null;
  }
  interface ExtraPracticeResponse {
    status: string;
    problem?: Record<string, unknown> | null;
  }
  interface HelloResponse {
    message: string;
  }
  interface LearningProgressResponse {
    skills?: Array<Record<string, unknown>>;
    active_track_id?: string;
    active_track?: Record<string, unknown> | null;
    tracks?: Record<string, unknown>;
    track_readiness?: Record<string, unknown> | null;
    active_minutes?: number;
    revision?: string;
    policy_version?: string;
    generated_at?: string;
    applied_practice_seq?: number;
    catalog_seq?: number;
    content_release_id?: string | null;
    required_practice_seq?: number;
    pending?: boolean;
    freshness?: string;
    cache?: string;
  }
  interface LearningSettingsResponse {
    profile_id?: string | null;
    timezone: string;
    daily_count: number;
    daily_new_count?: number | null;
    daily_review_cap?: number | null;
    active_track_id?: string | null;
    weekly_focus_hours?: number | null;
    weights?: Record<string, unknown>;
    revision: number;
  }
  interface LearningTodayResponse {
    applied_practice_seq: number;
    catalog_available: boolean;
    tracks?: Record<string, unknown>;
    plan?: DailyPlanResponse | null;
    settings: LearningSettingsResponse;
    pending: boolean;
  }
  interface LiveResponse {
    service: string;
    status: string;
  }
  interface NextHarderResponse {
    available: boolean;
    problem?: Record<string, unknown> | null;
  }
  interface Plan {
    command_id: string;
    refresh?: boolean;
    expected_revision?: number | null;
  }
  interface ReadyCapabilities {
    own_database: boolean;
    broker_required_for_local_writes: boolean;
  }
  interface ReadyResponse {
    status: string;
    capabilities: ReadyCapabilities;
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
  interface Responses {
    "POST /api/v1/learning/daily-plans": DailyPlanResponse;
    "GET /api/v1/learning/extra-practice": ExtraPracticeResponse;
    "GET /api/v1/learning/next-harder": NextHarderResponse;
    "GET /api/v1/learning/progress": LearningProgressResponse;
    "PATCH /api/v1/learning/settings": LearningSettingsResponse;
    "GET /api/v1/learning/today": LearningTodayResponse;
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
  interface DiagnosticsResponse {
    pending_outbox: number;
    oldest_pending_seconds?: number | null;
  }
  interface HelloResponse {
    message: string;
  }
  interface LiveResponse {
    service: string;
    status: string;
  }
  interface ReadyCapabilities {
    own_database: boolean;
    broker_required_for_local_writes: boolean;
  }
  interface ReadyResponse {
    status: string;
    capabilities: ReadyCapabilities;
  }
  interface ReportArtifactResponse {
    artifact: Record<string, unknown>;
    manifest: Record<string, unknown>;
    stale?: boolean;
  }
  interface ReportJobCreatedResponse {
    job_id: string;
    status: string;
  }
  interface ReportJobResponse {
    id: string;
    status: string;
    created_at?: string | null;
    manifest?: Record<string, unknown> | null;
    stale?: boolean;
  }
  interface WorksheetDailyResponse {
    id?: string | null;
    worksheet_id?: string | null;
    date?: string | null;
    plan_id?: string | null;
    plan_revision?: number | null;
    items?: Array<Record<string, unknown>>;
  }
  interface Responses {
    "POST /api/v1/reports/jobs": ReportJobCreatedResponse;
    "GET /api/v1/reports/jobs/{job_id}": ReportJobResponse;
    "GET /api/v1/reports/jobs/{job_id}/artifact": ReportArtifactResponse;
    "GET /api/v1/reports/theory/{topic_id}/{section}/pdf": unknown;
    "POST /api/v1/reports/worksheets/daily": WorksheetDailyResponse;
    "GET /api/v1/reports/worksheets/{worksheet_id}/pdf": unknown;
  }
}

export declare namespace Character {
  interface CharacterCatalogResponse {
    catalog_version: string;
    ruleset_version: string;
    slots: Array<string>;
    items?: Array<Record<string, unknown>>;
    sets?: Array<Record<string, unknown>>;
    ranks?: Array<Record<string, unknown>>;
  }
  interface CharacterCollectionResponse {
    profile_id?: string | null;
    positions?: Array<string | null>;
    revision: number;
  }
  interface CharacterDiagnosticsResponse {
    inbox?: Array<Record<string, unknown>>;
    ledger?: Record<string, unknown> | null;
  }
  interface CharacterInventoryResponse {
    items?: Array<CharacterItemResponse>;
    total: number;
    catalog_version: string;
  }
  interface CharacterItemResponse {
    id: string;
    owned?: boolean;
    equipped?: boolean;
    current_qualified?: boolean;
    evidence_recheck?: boolean;
  }
  interface CharacterJournalResponse {
    entries?: Array<Record<string, unknown>>;
    next_cursor?: number;
    chapters?: Array<Record<string, unknown>>;
  }
  interface CharacterLoadoutResponse {
    profile_id?: string | null;
    slots?: Record<string, string | null>;
    revision: number;
    rig_version?: string | null;
    manifest_url?: string | null;
  }
  interface CharacterOperationResponse {
    status?: string | null;
  }
  interface CharacterPathResponse {
    ranks?: Array<Record<string, unknown>>;
    disciplines?: Array<Record<string, unknown>>;
    volumes?: Array<Record<string, unknown>>;
    trials?: Array<Record<string, unknown>>;
    seals?: Record<string, unknown>;
    summary_revision: number;
  }
  interface CharacterPreferencesResponse {
    profile_id?: string | null;
    preferences?: Record<string, unknown>;
    revision: number;
  }
  interface CharacterSnapshotResponse {
    schema_version: number;
    catalog_version: string;
    tables?: Record<string, Array<Record<string, unknown>>>;
  }
  interface CharacterSummaryResponse {
    xp: number;
    level: number;
    chronicles?: number | Record<string, unknown> | Array<unknown>;
    rank: Record<string, unknown>;
    metrics?: Record<string, unknown>;
    computed_at?: string | null;
    summary_revision: number;
    catalog_version: string;
    ruleset_version: string;
    source_checkpoints?: Record<string, number>;
    freshness: string;
    next_level?: Record<string, unknown> | null;
    preferences?: Record<string, unknown>;
    next_reward?: Record<string, unknown> | null;
    daily_checkin: DailyCheckinStatus;
    rhythm?: Record<string, unknown>;
  }
  interface Collection {
    command_id: string;
    expected_revision: number;
    positions: Array<string | null>;
  }
  interface Command {
    command_id: string;
  }
  interface DailyCheckinResponse {
    claimed: boolean;
    date: string;
    delta: number;
    items?: Array<Record<string, unknown>>;
    streak: number;
    summary_revision: number;
  }
  interface DailyCheckinStatus {
    claimed_today: boolean;
    date: string;
    xp: number;
    streak: number;
    dates?: Array<string>;
  }
  interface DiagnosticsResponse {
    pending_outbox: number;
    oldest_pending_seconds?: number | null;
  }
  interface HelloResponse {
    message: string;
  }
  interface LiveResponse {
    service: string;
    status: string;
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
  interface ReadyCapabilities {
    own_database: boolean;
    broker_required_for_local_writes: boolean;
  }
  interface ReadyResponse {
    status: string;
    capabilities: ReadyCapabilities;
  }
  interface Responses {
    "GET /api/character/v1/catalog": CharacterCatalogResponse;
    "GET /api/character/v1/me/collection": CharacterCollectionResponse;
    "PUT /api/character/v1/me/collection": CharacterCollectionResponse;
    "POST /api/character/v1/me/daily-checkin": DailyCheckinResponse;
    "GET /api/character/v1/me/diagnostics": CharacterDiagnosticsResponse;
    "GET /api/character/v1/me/inventory": CharacterInventoryResponse;
    "GET /api/character/v1/me/items/{item_id}": CharacterItemResponse;
    "GET /api/character/v1/me/journal": CharacterJournalResponse;
    "GET /api/character/v1/me/loadout": CharacterLoadoutResponse;
    "PUT /api/character/v1/me/loadout": CharacterLoadoutResponse;
    "GET /api/character/v1/me/operations/{correlation_id}": CharacterOperationResponse;
    "GET /api/character/v1/me/path": CharacterPathResponse;
    "GET /api/character/v1/me/preferences": CharacterPreferencesResponse;
    "PATCH /api/character/v1/me/preferences": CharacterPreferencesResponse;
    "GET /api/character/v1/me/summary": CharacterSummaryResponse;
  }
}
