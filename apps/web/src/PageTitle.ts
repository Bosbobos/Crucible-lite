import type {Route} from './BrowserNavigation';
import {atlasDisciplines} from './LibraryAtlasModel';
import {SIDE_QUESTS, sideQuestTopicMeta} from './SideQuestsModel';

const BRAND = 'Crucible';

const TEX_SYMBOLS: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε',
  lambda: 'λ', mu: 'μ', sigma: 'σ', pi: 'π', phi: 'φ', theta: 'θ', omega: 'ω',
  Sigma: 'Σ', Delta: 'Δ', Lambda: 'Λ', Omega: 'Ω',
  infty: '∞', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
  times: '×', cdot: '·', pm: '±', to: '→', rightarrow: '→', in: '∈',
  sum: '∑', prod: '∏', int: '∫', partial: '∂', nabla: '∇',
};

export function cleanTitleText(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|mathbb|mathcal)\{([^}]*)\}/g, '$1')
    .replace(/\\([a-zA-Z]+)/g, (_match, cmd: string) => TEX_SYMBOLS[cmd] ?? cmd)
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export type PageTitleInput = {
  loading: boolean;
  logged: boolean;
  paperDollLab?: boolean;
  route: Route;
  attempt?: {id: string; problem: {id: string; title: string}} | null;
  panel?: {title?: string; kind?: string} | null;
  catalogTopic?: {id: string; title: string} | null;
};

function joinTitle(...parts: Array<string | undefined | null>): string {
  return parts.filter((part): part is string => !!part && !!part.trim()).join(' · ');
}

export function buildPageTitle({
  loading,
  logged,
  paperDollLab = false,
  route,
  attempt,
  panel,
  catalogTopic,
}: PageTitleInput): string {
  if (loading) return BRAND;
  if (!logged) return joinTitle('Вход', BRAND);
  if (paperDollLab) return joinTitle('Paper Doll Lab', BRAND);

  const discipline = atlasDisciplines.find(d => d.id === route.atlasDiscipline);
  const atlasTopic = discipline?.topics.find(t => t.id === route.atlasTopic);

  switch (route.page) {
    case 'today':
      return joinTitle('Сегодня', BRAND);
    case 'life':
      if (route.lifeView === 'day') return joinTitle(route.lifeDate || 'Лист дня', 'Жизнь', BRAND);
      if (route.lifeView === 'retro') return joinTitle('Ретроспектива', 'Покои', BRAND);
      return joinTitle('Покои', BRAND);
    case 'settings':
      return joinTitle('Настройки', BRAND);
    case 'contest':
      return joinTitle('Контест', BRAND);
    case 'review':
      return joinTitle(
        route.reviewTab === 'questions' ? 'Вопросы' : route.reviewTab === 'history' ? 'История' : 'Журнал ошибок',
        BRAND,
      );
    case 'practice': {
      if (route.bank && !route.attemptId) {
        if (atlasTopic) return joinTitle(atlasTopic.title, 'Банк задач', BRAND);
        if (discipline) return joinTitle(discipline.title, 'Банк задач', BRAND);
        return joinTitle('Банк задач', BRAND);
      }
      const matchedAttempt = attempt && (!route.attemptId || attempt.id === route.attemptId) ? attempt : null;
      if (route.material) {
        const materialTitle = cleanTitleText(panel?.title || catalogTopic?.title);
        const problemId = matchedAttempt?.problem.id;
        if (route.laboratory && materialTitle) {
          return joinTitle('Лаборатория', materialTitle, problemId, BRAND);
        }
        if (materialTitle) {
          return joinTitle(materialTitle, problemId, BRAND);
        }
        if (problemId) return joinTitle(problemId, BRAND);
        return joinTitle('Стол', BRAND);
      }
      if (matchedAttempt) {
        const problemTitle = cleanTitleText(matchedAttempt.problem.title);
        return joinTitle(matchedAttempt.problem.id, problemTitle, BRAND);
      }
      return joinTitle('Стол', BRAND);
    }
    case 'library': {
      if (route.material) {
        const materialTitle = cleanTitleText(panel?.title || catalogTopic?.title || route.topicId);
        if (route.laboratory && materialTitle) return joinTitle('Лаборатория', materialTitle, BRAND);
        if (materialTitle) return joinTitle(materialTitle, BRAND);
        return joinTitle('Библиотека', BRAND);
      }
      if (route.notes) {
        if (discipline) return joinTitle('Пометы', discipline.title, BRAND);
        return joinTitle('Пометы на полях', BRAND);
      }
      if (atlasTopic && discipline) return joinTitle(atlasTopic.title, discipline.title, BRAND);
      if (discipline) return joinTitle(discipline.title, 'Библиотека', BRAND);
      return joinTitle('Библиотека', BRAND);
    }
    case 'side-quests': {
      if (route.material) {
        const meta = route.topicId ? sideQuestTopicMeta(route.topicId) : undefined;
        const materialTitle = cleanTitleText(panel?.title || catalogTopic?.title || meta?.title || route.topicId);
        if (materialTitle) return joinTitle(materialTitle, 'Сайд-квесты', BRAND);
        return joinTitle('Сайд-квесты', BRAND);
      }
      if (route.sideQuest) {
        const quest = SIDE_QUESTS.find(q => q.id === route.sideQuest);
        if (quest) return joinTitle(quest.title, 'Сайд-квесты', BRAND);
      }
      return joinTitle('Сайд-квесты', BRAND);
    }
  }
}
