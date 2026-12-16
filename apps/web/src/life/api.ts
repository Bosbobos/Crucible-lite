import {api, authFetch, getCsrf, uid} from '../api';
import type {ApiError} from '../api';
import type {
  LifeBootstrap,
  LifeBookmark,
  LifeDay,
  LifeFeeling,
  LifeRetrospectiveData,
  LifeSanctuaryData,
  LifeSettings,
  LifeTagDef,
  LifeTagType,
} from './types';

function cmd<T extends Record<string, unknown>>(path: string, method: string, body: T): Promise<any> {
  return api(path, method, {command_id: uid(), ...body});
}

export const fetchLifeBootstrap = (signal?: AbortSignal): Promise<LifeBootstrap> =>
  api('life/bootstrap', 'GET', undefined, signal);

export const fetchSanctuary = (signal?: AbortSignal): Promise<LifeSanctuaryData> =>
  api('life/sanctuary', 'GET', undefined, signal);

export const fetchLifeDay = (dayDate: string, signal?: AbortSignal): Promise<LifeDay> =>
  api(`life/days/${encodeURIComponent(dayDate)}`, 'GET', undefined, signal);

export const saveLifeDay = (
  dayDate: string,
  payload: {
    expected_revision?: number | null;
    headline: string;
    summary: string;
    quote: string;
    long_note: string;
    warmth: number | null;
    productivity: number | null;
    clarity: number | null;
    favorite: boolean;
    exclude_from_random: boolean;
    reflection_prompt_idx: number;
    feeling_ids: string[];
    tags: Array<{tag_id: string; rating: number | null; num_value: number | null; duration_minutes: number | null}>;
    events: Array<{id?: string; when_label: string; text: string}>;
  },
): Promise<LifeDay> => cmd(`life/days/${encodeURIComponent(dayDate)}`, 'PUT', payload);

export const sealLifeDay = (dayDate: string, expectedRevision?: number | null): Promise<LifeDay> =>
  cmd(`life/days/${encodeURIComponent(dayDate)}/seal`, 'POST', {expected_revision: expectedRevision ?? null});

export const setLifePrivacy = (workMode: boolean): Promise<{work_mode: boolean; revision: number}> =>
  cmd('life/privacy', 'POST', {work_mode: workMode});

export const updateLifeSettings = (patch: {
  expected_revision: number;
  glass_mode?: 'clear' | 'tinted';
  base_opacity?: number;
  timezone?: string;
}): Promise<LifeSettings> => cmd('life/settings', 'PATCH', patch);

export const createLifeFeeling = (label: string, color: string): Promise<LifeFeeling> =>
  cmd('life/feelings', 'POST', {label, color});

export const updateLifeFeeling = (
  id: string,
  expectedRevision: number,
  patch: {label?: string; color?: string},
): Promise<LifeFeeling> =>
  cmd(`life/feelings/${encodeURIComponent(id)}`, 'PATCH', {expected_revision: expectedRevision, ...patch});

export const createLifeTag = (label: string, tagType: LifeTagType = 'fact', unit?: string): Promise<LifeTagDef> =>
  cmd('life/tags', 'POST', {label, tag_type: tagType, unit: unit || null});

export const createLifeBookmark = (payload: {day_date?: string; label?: string; source?: string}): Promise<LifeBookmark> =>
  cmd('life/bookmarks', 'POST', payload);

export const updateLifeBookmark = (id: string, label: string): Promise<LifeBookmark> =>
  cmd(`life/bookmarks/${encodeURIComponent(id)}`, 'PATCH', {label});

export const deleteLifeBookmark = (id: string): Promise<{deleted: boolean}> =>
  api(`life/bookmarks/${encodeURIComponent(id)}`, 'DELETE');

export async function uploadLifePhoto(dayDate: string, file: File): Promise<LifeDay> {
  const form = new FormData();
  form.append('file', file);
  const csrf = getCsrf();
  const response = await authFetch(`/api/v1/life/days/${encodeURIComponent(dayDate)}/photos`, {
    method: 'POST',
    headers: csrf ? {'X-CSRF-Token': csrf} : {},
    body: form,
  });
  if (!response.ok) {
    let detail = 'Не удалось загрузить фотографию';
    try {
      const data = await response.json();
      if (typeof data.detail === 'string') detail = data.detail;
    } catch { /* ignore */ }
    const err: ApiError = new Error(detail);
    err.status = response.status;
    throw err;
  }
  return response.json();
}

export const updateLifePhoto = (photoId: string, patch: {caption?: string; is_cover?: boolean}): Promise<LifeDay> =>
  cmd(`life/photos/${encodeURIComponent(photoId)}`, 'PATCH', patch);

export const deleteLifePhoto = (photoId: string): Promise<LifeDay> =>
  api(`life/photos/${encodeURIComponent(photoId)}`, 'DELETE');

export const fetchLifeRetrospective = (
  period: 'week' | 'month',
  anchor?: string,
  signal?: AbortSignal,
): Promise<LifeRetrospectiveData> => {
  const params = new URLSearchParams({period});
  if (anchor) params.set('date', anchor);
  return api(`life/retrospectives?${params.toString()}`, 'GET', undefined, signal);
};
