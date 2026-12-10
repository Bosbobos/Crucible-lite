// Проба смены экрана (раунд 4, docs/worklog.md): все экраны стоят на одном листе, поэтому лист при смене не трогаем —
// старый снимок листа расплывается поверх нового, а текст нового экрана собирается из размытия («тушь»).
// Вариант и темп выбираются в Настройках («Интерфейс → Смена экрана»), хранятся в localStorage; «волна» — прежнее поведение.
import {EASE, SMOOTH, play} from './engine';

export type SwitchVariant = 'wave' | 'ink' | 'ink-cross' | 'ink-soft' | 'ink-wave';
// Раунд 4: «Разом», «По блокам», «Тёплым», «Тлеющие блоки» отклонены; «Тушь» — самая приятная, но мигает на длинном тексте:
// между уходом старого текста и приходом нового лист на миг пустой. Вариации ниже убирают пустой кадр.
export const SWITCH_VARIANTS: {value: SwitchVariant; label: string; note: string}[] = [
  {value: 'wave', label: 'Волна', note: 'Как сейчас: новый лист проступает мягкой волной сверху вниз.'},
  {value: 'ink', label: 'Тушь (было)', note: 'Старый текст гаснет, новый собирается из размытого пятна тремя ярусами. Между ними лист на миг пустой — мигает на длинном тексте.'},
  {value: 'ink-cross', label: 'А · Перетекает', note: 'Старый текст расплывается, и в это же время новый собирается из того же размытия — пустого листа нет. Весь текст вместе.'},
  {value: 'ink-soft', label: 'Б · Тихая', note: 'То же перетекание, но размытие вдвое слабее и чуть дольше: почти обычная смена, только мягкая.'},
  {value: 'ink-wave', label: 'В · Сверху вниз', note: 'Расплывание идёт мягкой полосой сверху вниз: каждое место листа сразу меняет старый текст на новый, без пустоты.'},
];
export const SWITCH_TEMPOS = [0.75, 1, 1.5] as const;

/** Старый снимок листа (motion.css): сколько гаснет и когда начинает проступать новый текст. */
const TIMING: Record<Exclude<SwitchVariant, 'wave'>, {out: number; start: number}> = {
  'ink': {out: 180, start: 180},
  'ink-cross': {out: 300, start: 40},
  'ink-soft': {out: 340, start: 0},
  'ink-wave': {out: 380, start: 0},
};

const VARIANT_KEY = 'crucible-switch-variant', TEMPO_KEY = 'crucible-switch-tempo';
const read = (k: string) => {try {return localStorage.getItem(k);} catch {return null;}};
const write = (k: string, v: string) => {try {localStorage.setItem(k, v);} catch { /* только на эту вкладку */ }};

export function switchVariant(): SwitchVariant {
  const v = read(VARIANT_KEY) as SwitchVariant | null;
  return v && SWITCH_VARIANTS.some(x => x.value === v) ? v : 'wave';
}
export function switchTempo(): number {
  const t = Number(read(TEMPO_KEY));
  return (SWITCH_TEMPOS as readonly number[]).includes(t) ? t : 1;
}
export function setSwitchVariant(v: SwitchVariant) {write(VARIANT_KEY, v);}
export function setSwitchTempo(t: number) {write(TEMPO_KEY, String(t));}

/** Сколько гаснет старый снимок листа (motion.css, sw-out). */
export const outMs = (v: SwitchVariant) => v === 'wave' ? 0 : Math.round(TIMING[v].out * switchTempo());

/* Что считается «текстом» нового экрана: текстовые листья, формулы, картинки, значки, редактор. Бумага (фоны, рамки) не трогается. */
const UNITS = '.katex-display,.katex,img,canvas,svg,.cm-scroller,.cm-placeholder';
const SKIP = 'dialog,.sr-only,.character-dock,.hero-dock-host,.dk-svg,.burnlay,.today-banner-blueprint,.today-banner-cut,.today-banner-wall';
/** Блок — смысловая единица, по которой считается задержка: заголовок, абзац, карточка, панель. */
const BLOCK = 'h1,h2,h3,h4,p,li,dt,dd,figure,table,blockquote,label,button,a,.katex-display,.sheet-head-brow,.sheet-head-sub,[class*="card"],[class*="plate"],.hud-cell,.timer,.notebook-header,.editor-toolbar,.cm-editor,.paper-heading,.resource-heading';

const ownText = (el: Element) => [...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());

/** Носители «чернил»: элементы со своим текстом (в том числе текст вперемешку с формулами) и картинки, формулы, значки, редактор. Вложенные в выбранный — не отдельно. */
function units(root: Element): HTMLElement[] {
  const vh = window.innerHeight;
  const picked = [...root.querySelectorAll<HTMLElement>('*')].filter(el => {
    if (el.closest(SKIP) || !(el.matches(UNITS) || ownText(el))) return false;
    const r = el.getBoundingClientRect();
    // с запасом ниже окна: пока досчитывается раскладка (формулы, картинки), нижние блоки ещё могут въехать в окно
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh * 2;
  });
  const set = new Set(picked);
  return picked.filter(el => {
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (set.has(p)) return false;
    return true;
  });
}

/** Верх блока, к которому относится носитель: по нему считается задержка (весь блок проявляется вместе). */
const blockTop = (el: HTMLElement) => ((el.closest(BLOCK) as HTMLElement | null) || el).getBoundingClientRect().top;

/** Проявляет текст нового экрана. Вызывается в той же задаче, что и отрисовка нового экрана, — до первого кадра. */
export function revealNewScreen(root: Element, v: SwitchVariant) {
  if (v === 'wave') return;
  const k = switchTempo(), T = (ms: number) => ms * k;
  const top = root.getBoundingClientRect().top, span = Math.max(300, window.innerHeight - top);
  const t0 = performance.now(), start = T(TIMING[v].start);
  const done = new Set<HTMLElement>();
  // задержка считается от начала перехода: то, что дорисовалось позже (редактор, ленивые блоки), встаёт в общий ритм,
  // а опоздавшее проявляется целиком с момента появления, без скачка
  const opt = (dur: number, delay: number, easing = EASE): KeyframeAnimationOptions =>
    ({duration: T(dur), delay: Math.max(0, start + T(delay) - (performance.now() - t0)), easing, fill: 'both'});
  const reveal = (el: HTMLElement) => {
    done.add(el);
    const rel = Math.min(1, Math.max(0, (blockTop(el) - top) / span));
    if (v === 'ink') {
      const tier = rel < .2 ? 0 : rel < .55 ? 1 : 2;
      play(el, [{opacity: 0, filter: 'blur(5px) contrast(.35)'}, {opacity: 1, filter: 'blur(0) contrast(1)'}], opt(380, tier * 100, SMOOTH));
    } else if (v === 'ink-cross') play(el, [{opacity: 0, filter: 'blur(4px)'}, {opacity: 1, filter: 'blur(0)'}], opt(340, 0, SMOOTH));
    else if (v === 'ink-soft') play(el, [{opacity: 0, filter: 'blur(2px)'}, {opacity: 1, filter: 'blur(0)'}], opt(380, 0, SMOOTH));
    else if (v === 'ink-wave') play(el, [{opacity: 0, filter: 'blur(3px)'}, {opacity: 1, filter: 'blur(0)'}], opt(220, Math.max(0, rel * 300 - 60), SMOOTH));  // середина проявления — когда полоса проходит блок
  };
  units(root).forEach(reveal);
  const covered = (el: Element) => {for (let p: Element | null = el; p && p !== root; p = p.parentElement) if (done.has(p as HTMLElement)) return true; return false;};
  const mo = new MutationObserver(list => {
    for (const m of list) m.addedNodes.forEach(n => {
      if (!(n instanceof HTMLElement) || covered(n)) return;
      (n.matches(UNITS) || ownText(n) ? [n] : units(n)).filter(el => !covered(el)).forEach(reveal);
    });
  });
  mo.observe(root, {childList: true, subtree: true});
  window.setTimeout(() => mo.disconnect(), start + T(600));
}
