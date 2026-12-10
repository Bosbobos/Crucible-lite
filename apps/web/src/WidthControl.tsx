import {useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore} from 'react';
import type {CSSProperties, PointerEvent as ReactPointerEvent, RefObject} from 'react';

export interface WidthSpec {
  readonly key: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly defaultValue: number;
  /**
   * Как узнать реальный предел: CSS-переменная, контейнер, где она задана, и элемент,
   * чью фактическую ширину она ограничивает. Без этого слайдер «насыщается» —
   * дальше ширины экрана текст не растёт, а ползунок продолжает ехать.
   */
  readonly probe?: {
    readonly cssVar: string;
    readonly scope: string;
    readonly target: string;
  };
}

export const THEORY_WIDTH: WidthSpec = {
  key: 'crucible-theory-width',
  min: 560,
  max: 1280,
  step: 10,
  defaultValue: 720,
  probe: {cssVar: '--theory-width', scope: '.theory-view', target: '.theory-text'},
} as const;

export const PRACTICE_WIDTH: WidthSpec = {
  key: 'crucible-practice-width',
  min: 960,
  max: 1800,
  step: 16,
  defaultValue: 1248,
} as const;

const listeners = new Map<string, Set<() => void>>();
let storageListenerAttached = false;

function ensureStorageListener() {
  if (storageListenerAttached || typeof window === 'undefined') return;
  storageListenerAttached = true;
  window.addEventListener('storage', event => {
    if (!event.key) {
      for (const set of listeners.values()) {
        for (const notify of set) notify();
      }
      return;
    }
    const set = listeners.get(event.key);
    if (set) {
      for (const notify of set) notify();
    }
  });
}

function subscribeKey(key: string, notify: () => void): () => void {
  ensureStorageListener();
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(notify);
  return () => {
    const current = listeners.get(key);
    if (!current) return;
    current.delete(notify);
    if (current.size === 0) listeners.delete(key);
  };
}

function notifyKey(key: string) {
  const set = listeners.get(key);
  if (!set) return;
  for (const notify of set) notify();
}

function normalizeWidth(raw: number, spec: WidthSpec): number {
  if (!Number.isFinite(raw)) return spec.defaultValue;
  const clamped = Math.min(spec.max, Math.max(spec.min, raw));
  const steps = Math.round((clamped - spec.min) / spec.step);
  return Math.min(spec.max, Math.max(spec.min, spec.min + steps * spec.step));
}

function readStoredWidth(spec: WidthSpec): number | null {
  try {
    const raw = localStorage.getItem(spec.key);
    if (raw === null) return null;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return null;
    const normalized = normalizeWidth(parsed, spec);
    return normalized === spec.defaultValue ? null : normalized;
  } catch {
    return null;
  }
}

export function useLayoutWidth(spec: WidthSpec): {
  value: number;
  isCustom: boolean;
  setValue: (next: number) => void;
  reset: () => void;
} {
  const stored = useSyncExternalStore(
    useCallback(notify => subscribeKey(spec.key, notify), [spec.key]),
    useCallback(() => readStoredWidth(spec), [spec]),
    useCallback(() => null, []),
  );

  const setValue = useCallback(
    (next: number) => {
      const normalized = normalizeWidth(next, spec);
      try {
        if (normalized === spec.defaultValue) {
          localStorage.removeItem(spec.key);
        } else {
          localStorage.setItem(spec.key, String(normalized));
        }
      } catch {
        // Игнорируем ограничения доступа к localStorage.
      }
      notifyKey(spec.key);
    },
    [spec],
  );

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(spec.key);
    } catch {
      // Игнорируем ограничения доступа к localStorage.
    }
    notifyKey(spec.key);
  }, [spec.key]);

  return {
    value: stored ?? spec.defaultValue,
    isCustom: stored !== null,
    setValue,
    reset,
  };
}

/** Реальный максимум: какой ширины станет элемент, если снять ограничение переменной. */
function useWidthCapacity(
  root: RefObject<HTMLElement | null>,
  probe: WidthSpec['probe'],
  max: number,
): number {
  const [capacity, setCapacity] = useState(max);
  useEffect(() => {
    const element = root.current;
    // Слайдер может жить вне контейнера (в верхней плашке) — тогда ищем его на странице.
    const scope = probe && element ? element.closest<HTMLElement>(probe.scope) ?? document.querySelector<HTMLElement>(probe.scope) : null;
    if (!probe || !scope) return;
    const holders = [scope, scope.closest<HTMLElement>('.shell')].filter((node): node is HTMLElement => !!node);
    const measure = () => {
      const target = scope.querySelector<HTMLElement>(probe.target);
      if (!target) return;
      const saved = holders.map(node => node.style.getPropertyValue(probe.cssVar));
      for (const node of holders) node.style.setProperty(probe.cssVar, `${max}px`);
      const width = target.getBoundingClientRect().width;
      holders.forEach((node, i) => node.style.setProperty(probe.cssVar, saved[i]));
      if (width > 0) setCapacity(Math.min(max, Math.floor(width)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    const main = scope.parentElement;
    if (main) observer.observe(main);
    // Панели (пометы, задачи, черновик) меняют раскладку без изменения размеров окна.
    const mutations = new MutationObserver(measure);
    mutations.observe(scope, {attributes: true, attributeFilter: ['class']});
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [root, probe, max]);
  return capacity;
}

const THUMB = 14;

export function WidthSlider({
  value,
  min,
  max,
  step,
  defaultValue,
  isCustom,
  label,
  compact = false,
  className = '',
  probe,
  onChange,
  onReset,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  isCustom: boolean;
  label: string;
  compact?: boolean;
  className?: string;
  probe?: WidthSpec['probe'];
  onChange: (next: number) => void;
  onReset: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const capacity = useWidthCapacity(rootRef, probe, max);
  const limit = Math.max(min + step, min + Math.floor((capacity - min) / step) * step);
  const shown = Math.min(value, limit);
  const span = Math.max(1, limit - min);
  const pct = Math.max(0, Math.min(100, ((shown - min) / span) * 100));
  const defaultRatio = Math.max(0, Math.min(1, (defaultValue - min) / span));

  // Перетаскивание: дорожка «заморожена» там, где её схватили. Панель с контролом
  // центрируется и растёт вместе с текстом, и без этого ползунок уезжает из-под курсора,
  // а нативный range пересчитывает значение по новой позиции — отсюда рывки.
  const drag = useRef<{pointerId: number; left: number; width: number; rootLeft: number} | null>(null);

  const valueAt = (clientX: number) => {
    const state = drag.current;
    if (!state) return shown;
    const ratio = (clientX - state.left - THUMB / 2) / Math.max(1, state.width - THUMB);
    const raw = min + Math.max(0, Math.min(1, ratio)) * span;
    return Math.min(limit, min + Math.round((raw - min) / step) * step);
  };

  const pin = () => {
    const root = rootRef.current;
    const state = drag.current;
    if (!root || !state) return;
    root.style.transition = 'none';
    root.style.transform = '';
    const natural = root.getBoundingClientRect().left;
    const shift = state.rootLeft - natural;
    if (Math.abs(shift) > 0.5) root.style.transform = `translateX(${shift}px)`;
  };

  useLayoutEffect(pin, [value]);

  const onPointerDown = (event: ReactPointerEvent<HTMLInputElement>) => {
    if (event.button !== 0 || !rootRef.current) return;
    event.preventDefault();
    const input = event.currentTarget;
    input.focus();
    input.setPointerCapture(event.pointerId);
    const rect = input.getBoundingClientRect();
    drag.current = {
      pointerId: event.pointerId,
      left: rect.left,
      width: rect.width,
      rootLeft: rootRef.current.getBoundingClientRect().left,
    };
    const next = valueAt(event.clientX);
    if (next !== shown) onChange(next);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLInputElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    const next = valueAt(event.clientX);
    if (next !== shown) onChange(next);
  };

  const endDrag = (event: ReactPointerEvent<HTMLInputElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    const root = rootRef.current;
    if (!root || !root.style.transform) return;
    root.style.transition = 'transform .18s ease-out';
    root.style.transform = '';
  };

  const rootClass = [
    'width-control',
    compact ? 'width-control-compact' : '',
    isCustom ? 'is-custom' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass} ref={rootRef}>
      <svg
        className="width-control-icon"
        viewBox="0 0 16 16"
        width="15"
        height="15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1.5 3.5v9M14.5 3.5v9M4 8h8M5.8 6.2 4 8l1.8 1.8M10.2 6.2 12 8l-1.8 1.8" />
      </svg>
      <div
        className="width-slider-wrap"
        style={
          {
            '--slider-pct': `${pct}%`,
            '--default-ratio': String(defaultRatio),
          } as CSSProperties
        }
      >
        <span className="width-slider-default-tick" aria-hidden="true" hidden={defaultValue > limit} />
        <input
          type="range"
          className="width-slider-input"
          min={min}
          max={limit}
          step={step}
          value={shown}
          aria-label={label}
          aria-valuetext={`${shown} пикселей`}
          title={`${label}: ${shown} px (двойной клик — сброс)`}
          style={{touchAction: 'none'}}
          onChange={event => onChange(Number(event.target.value))}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onDoubleClick={onReset}
        />
      </div>
      {isCustom ? (
        <button
          type="button"
          className="width-control-value is-resettable"
          title={`Вернуть по умолчанию (${defaultValue} px)`}
          aria-label={`Сбросить ширину (${defaultValue} px)`}
          onClick={onReset}
        >
          {shown}px
        </button>
      ) : (
        <span className="width-control-value" aria-hidden="true">
          {shown}px
        </span>
      )}
    </div>
  );
}

/**
 * Ширина листа по умолчанию — та же, что у «Сегодня»: содержимое .main без пользовательской ширины
 * (max-width 1424px минус поля страницы). Нужна слайдеру Стола, чтобы показывать реальное значение и точку сброса.
 */
export function useSheetWidth(fallback: number, active = true): number {
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const body = active ? document.querySelector<HTMLElement>('.body') : null;
    if (!body) return;
    const update = () => {
      const main = body.querySelector<HTMLElement>('main.main');
      const pad = main ? parseFloat(getComputedStyle(main).paddingLeft) + parseFloat(getComputedStyle(main).paddingRight) : 64;
      setWidth(Math.round(Math.min(body.clientWidth, 1424) - pad));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(body);
    return () => observer.disconnect();
  }, [active]);
  return width;
}
