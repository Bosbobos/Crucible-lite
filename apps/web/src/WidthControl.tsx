import {useCallback, useSyncExternalStore} from 'react';
import type {CSSProperties} from 'react';

export interface WidthSpec {
  readonly key: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly defaultValue: number;
}

export const THEORY_WIDTH: WidthSpec = {
  key: 'crucible-theory-width',
  min: 560,
  max: 1280,
  step: 10,
  defaultValue: 720,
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
  onChange: (next: number) => void;
  onReset: () => void;
}) {
  const span = Math.max(1, max - min);
  const pct = Math.max(0, Math.min(100, ((value - min) / span) * 100));
  const defaultRatio = Math.max(0, Math.min(1, (defaultValue - min) / span));

  const rootClass = [
    'width-control',
    compact ? 'width-control-compact' : '',
    isCustom ? 'is-custom' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass}>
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
        <span className="width-slider-default-tick" aria-hidden="true" />
        <input
          type="range"
          className="width-slider-input"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={label}
          aria-valuetext={`${value} пикселей`}
          title={`${label}: ${value} px (двойной клик — сброс)`}
          onChange={event => onChange(Number(event.target.value))}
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
          {value}px
        </button>
      ) : (
        <span className="width-control-value" aria-hidden="true">
          {value}px
        </span>
      )}
    </div>
  );
}
