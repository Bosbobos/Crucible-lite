export type LifeTagType = 'fact' | 'fact_rating' | 'scale' | 'number' | 'duration';
export type LifeGlassMode = 'clear' | 'tinted';
export type LifeTimeOfDay = 'morning' | 'day' | 'evening';

export type LifeSettings = {
  revision: number;
  timezone: string;
  day_boundary_hour: number;
  glass_mode: LifeGlassMode;
  base_opacity: number;
  work_mode: boolean;
};

export type LifeFeeling = {
  id: string;
  label: string;
  color: string;
  sort_order?: number;
  revision?: number;
};

export type LifeTagDef = {
  id: string;
  label: string;
  tag_type: LifeTagType;
  unit?: string | null;
  sort_order?: number;
  revision?: number;
};

export type LifeDayTag = {
  tag_id: string;
  label: string;
  tag_type: LifeTagType;
  unit?: string | null;
  rating: number | null;
  num_value: number | null;
  duration_minutes: number | null;
};

export type LifeDayEvent = {
  id: string;
  when_label: string;
  text: string;
};

export type LifeBookmark = {
  id: string;
  day_date: string;
  captured_at: string;
  label: string;
  source: string;
};

export type LifePhoto = {
  id: string;
  width: number;
  height: number;
  mime_type: string;
  caption: string;
  is_cover: boolean;
  position: number;
  thumb_url: string;
  orig_url: string;
  created_at?: string | null;
};

export type LifeDay = {
  day_date: string;
  exists: boolean;
  revision: number;
  headline: string;
  summary: string;
  quote: string;
  long_note: string;
  warmth: number | null;
  productivity: number | null;
  clarity: number | null;
  favorite: boolean;
  exclude_from_random: boolean;
  sealed_at: string | null;
  reflection_prompt_idx: number;
  feelings: LifeFeeling[];
  tags: LifeDayTag[];
  events: LifeDayEvent[];
  bookmarks: LifeBookmark[];
  photos: LifePhoto[];
  updated_at?: string | null;
};

export type LifeBootstrap = {
  work_mode: boolean;
  today_date: string;
  time_of_day: LifeTimeOfDay;
  settings?: LifeSettings;
  palette?: string[];
  reflection_prompts?: string[];
  feelings?: LifeFeeling[];
  tag_definitions?: LifeTagDef[];
};

export type LifeSparkFormat = 'phrase' | 'photo' | 'date' | 'feelings';

export type LifeSpark = {
  format: LifeSparkFormat;
  format_label: string;
  invite: string;
  clue: {
    text?: string;
    photo_id?: string;
    width?: number;
    height?: number;
    day_date?: string;
    feelings?: LifeFeeling[];
  };
  day: LifeDay;
};

export type LifeRetroInvite = {
  period: 'week' | 'month';
  start: string;
  end: string;
  days: Array<{
    day_date: string;
    day_num: number;
    filled: boolean;
    warmth: number | null;
    productivity: number | null;
    clarity: number | null;
    headline: string;
  }>;
};

export type LifeSanctuaryData = {
  today_date: string;
  time_of_day: LifeTimeOfDay;
  today: {
    exists: boolean;
    sealed_at: string | null;
    bookmarks_count: number;
    headline: string;
    has_content: boolean;
  };
  recent_days: LifeDay[];
  echo: LifeDay | null;
  sparks: LifeSpark[];
  retrospective_invite: LifeRetroInvite | null;
};

export type LifeRetrospectiveData = {
  period: 'week' | 'month';
  start: string;
  end: string;
  prev_anchor: string;
  next_anchor: string | null;
  default_week_anchor: string;
  default_month_anchor: string;
  days: LifeDay[];
};
