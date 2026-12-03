import {createContext} from 'react';
import {atlasDisciplines, isSideQuestId, topicMaterials} from './LibraryAtlasModel';
import type {AtlasDiscipline, AtlasMaterial, AtlasProblem, AtlasTopic} from './LibraryAtlasModel';
import {headingId} from './MarkdownView';
import {isSideQuestTopic, sideQuestTopicMeta} from './SideQuestsModel';

export type NoteTone = 'gold' | 'azure' | 'emerald' | 'vermilion';
export type NoteScope = 'phrase' | 'chapter';
export type NoteMaterialKind = 'core' | 'theory';

export type TheoryNote = {
  id: string;
  topic_id: string;
  material_kind: NoteMaterialKind;
  content_release_id: string | null;
  chapter_index: number;
  chapter_title: string;
  scope: NoteScope;
  quote: string;
  prefix: string;
  suffix: string;
  start_offset: number | null;
  end_offset: number | null;
  tone: NoteTone;
  note: string;
  revision: number;
  created_at: string;
  updated_at: string;
};

export type CreateTheoryNoteInput = {
  topic_id: string;
  material_kind: NoteMaterialKind;
  content_release_id?: string | null;
  chapter_index: number;
  chapter_title: string;
  scope: NoteScope;
  quote?: string;
  prefix?: string;
  suffix?: string;
  start_offset?: number | null;
  end_offset?: number | null;
  tone: NoteTone;
  note: string;
};

export type UpdateTheoryNoteInput = {
  note?: string;
  tone?: NoteTone;
};

export type TheoryNotesController = {
  notes: TheoryNote[];
  loading: boolean;
  busy: boolean;
  error: string;
  clearError: () => void;
  refresh: () => Promise<void>;
  create: (input: CreateTheoryNoteInput) => Promise<TheoryNote>;
  update: (target: TheoryNote, patch: UpdateTheoryNoteInput) => Promise<TheoryNote>;
  remove: (target: TheoryNote) => Promise<void>;
};

export type ToneDescriptor = {
  id: NoteTone;
  label: string;
  meaning: string;
};

export const noteTones: ToneDescriptor[] = [
  {id: 'gold', label: 'Золото', meaning: 'Опорная мысль'},
  {id: 'azure', label: 'Лазурь', meaning: 'Определение'},
  {id: 'emerald', label: 'Изумруд', meaning: 'Ход довода'},
  {id: 'vermilion', label: 'Киноварь', meaning: 'Тонкое место'},
];

export const toneById: Record<NoteTone, ToneDescriptor> = {
  gold: noteTones[0],
  azure: noteTones[1],
  emerald: noteTones[2],
  vermilion: noteTones[3],
};

export const TheoryNotesContext = createContext<TheoryNotesController | null>(null);

export function hasNoteComment(item: Pick<TheoryNote, 'note'>): boolean {
  return item.note.trim().length > 0;
}

export function notesForMaterial(notes: TheoryNote[], topicId?: string, kind?: string): TheoryNote[] {
  if (!topicId || (kind !== 'core' && kind !== 'theory')) return [];
  return notes.filter(item => item.topic_id === topicId && item.material_kind === kind);
}

export function resolveNoteChapterIndex(note: Pick<TheoryNote, 'chapter_index' | 'chapter_title'>, chapters: {title: string}[]): number {
  if (!chapters.length) return 0;
  const clamped = Math.max(0, Math.min(note.chapter_index, chapters.length - 1));
  if (!note.chapter_title) return clamped;
  if (chapters[clamped] && headingId(chapters[clamped].title) === headingId(note.chapter_title)) return clamped;
  const byTitle = chapters.findIndex(chapter => headingId(chapter.title) === headingId(note.chapter_title));
  return byTitle >= 0 ? byTitle : clamped;
}

export function sortChapterNotes(notes: TheoryNote[]): TheoryNote[] {
  return [...notes].sort((a, b) => {
    if (a.scope !== b.scope) return a.scope === 'chapter' ? -1 : 1;
    if (a.scope === 'phrase' && b.scope === 'phrase') {
      const aOffset = a.start_offset ?? Number.MAX_SAFE_INTEGER;
      const bOffset = b.start_offset ?? Number.MAX_SAFE_INTEGER;
      if (aOffset !== bOffset) return aOffset - bOffset;
    }
    return a.created_at.localeCompare(b.created_at);
  });
}

export function formatNoteDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('ru-RU', {day: 'numeric', month: 'short'});
}

export const SIDE_QUEST_VIRTUAL_DISCIPLINE: AtlasDiscipline = {
  id: 'side-quests',
  title: 'Сайд-квесты · ML',
  hall: 'Боковой флигель',
  color: '#7C5C38',
  sections: [],
  topics: [],
};

export function locateTopicInAtlas(
  topicId: string,
  materials: AtlasMaterial[],
  problems: AtlasProblem[],
): {discipline?: AtlasDiscipline; topic?: AtlasTopic; material?: AtlasMaterial} {
  const material = materials.find(item => item.id === topicId);
  if (isSideQuestTopic(material) || isSideQuestId(topicId)) {
    const meta = sideQuestTopicMeta(topicId);
    return {
      discipline: SIDE_QUEST_VIRTUAL_DISCIPLINE,
      material: material || (meta ? {id: meta.id, title: meta.title, materials: {theory: true}} : undefined),
    };
  }
  for (const discipline of atlasDisciplines) {
    for (const topic of discipline.topics) {
      if (topic.materials.includes(topicId)) {
        return {discipline, topic, material};
      }
    }
  }
  for (const discipline of atlasDisciplines) {
    for (const topic of discipline.topics) {
      if (topicMaterials(topic, materials, problems).some(item => item.id === topicId)) {
        return {discipline, topic, material};
      }
    }
  }
  return {material};
}

export function pluralNotes(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${count} помет`;
  if (mod10 === 1) return `${count} помета`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} пометы`;
  return `${count} помет`;
}

export function pluralHighlights(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${count} выделений`;
  if (mod10 === 1) return `${count} выделение`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} выделения`;
  return `${count} выделений`;
}
