import {useEffect, useSyncExternalStore, type ReactNode} from 'react';
import './feedback.css';

/* Общий язык ожидания и ошибок: заглушка-лист, строка с сегментной шкалой,
   плашка ошибки с «Повторить» и уведомления внизу экрана (PRINCIPLES.md). */

const LINE_WIDTHS = ['92%', '78%', '86%', '64%', '81%', '70%'];

/** Пустой лист той же геометрии, что и готовый: страница не прыгает, когда приходят данные.
 *  Появляется с задержкой — на быстром ответе его не видно вовсе. */
export function SheetSkeleton({label, lines = 4, heading = true, className = ''}: {
  label: string;
  lines?: number;
  heading?: boolean;
  className?: string;
}) {
  return <div className={'sheet-skeleton ' + className} role="status" aria-busy="true">
    <span className="feedback-eyebrow">{label}…</span>
    {heading && <span className="sheet-skeleton-heading" aria-hidden="true"/>}
    {Array.from({length: lines}, (_, index) =>
      <span key={index} className="sheet-skeleton-line" style={{width: LINE_WIDTHS[index % LINE_WIDTHS.length]}} aria-hidden="true"/>)}
  </div>;
}

/** Короткое ожидание внутри уже открытого листа: подпись и бегущая сегментная шкала. */
export function InlineLoading({label}: {label: string}) {
  return <p className="inline-loading" role="status" aria-busy="true">
    <span className="inline-loading-scale" aria-hidden="true"><i/><i/><i/></span>{label}…
  </p>;
}

/** Ошибка, которую можно исправить: сообщение и действие рядом, а не текст без выхода. */
export function ErrorNotice({message, onRetry, retryLabel = 'Повторить', onDismiss, children, className = ''}: {
  message: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  onDismiss?: () => void;
  children?: ReactNode;
  className?: string;
}) {
  return <div className={'error-notice ' + className} role="alert">
    <span className="error-notice-mark" aria-hidden="true"/>
    <p className="error-notice-text">{message}</p>
    {(onRetry || children) && <span className="error-notice-actions">
      {onRetry && <button type="button" className="error-notice-retry" onClick={onRetry}>{retryLabel} →</button>}
      {children}
    </span>}
    {onDismiss && <button type="button" className="error-notice-close" aria-label="Закрыть" onClick={onDismiss}>×</button>}
  </div>;
}

type Tone = 'info' | 'ok' | 'error';
type Toast = {id: number; message: string; tone: Tone};
let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(listener => listener());

export function dismissToast(id: number) {
  toasts = toasts.filter(toast => toast.id !== id);
  emit();
}

/** Фоновое событие без своего места на странице: связь пропала, связь вернулась. */
export function notify(message: string, tone: Tone = 'info', timeout = tone === 'error' ? 7000 : 3500) {
  const id = nextId++;
  toasts = [...toasts.filter(toast => toast.message !== message), {id, message, tone}].slice(-3);
  emit();
  if (timeout > 0) window.setTimeout(() => dismissToast(id), timeout);
  return id;
}

function useToasts() {
  return useSyncExternalStore(
    listener => {listeners.add(listener); return () => listeners.delete(listener);},
    () => toasts,
    () => toasts,
  );
}

/** Область уведомлений у нижнего края. children — управляемые сверху плашки (глобальная ошибка). */
export function Toaster({children}: {children?: ReactNode}) {
  const items = useToasts();
  useConnectionNotices();
  return <div className="toaster" aria-live="polite">
    {children}
    {items.map(toast => <div key={toast.id} className={'toast toast-' + toast.tone} role={toast.tone === 'error' ? 'alert' : 'status'}>
      <span className="toast-mark" aria-hidden="true"/>
      <span className="toast-text">{toast.message}</span>
      <button type="button" className="error-notice-close" aria-label="Закрыть уведомление" onClick={() => dismissToast(toast.id)}>×</button>
    </div>)}
  </div>;
}

function useConnectionNotices() {
  useEffect(() => {
    let offlineToast = 0;
    const offline = () => {offlineToast = notify('Нет соединения с сервером. Новые изменения не сохранятся, пока связь не вернётся.', 'error', 0);};
    const online = () => {if (offlineToast) dismissToast(offlineToast); offlineToast = 0; notify('Соединение восстановлено', 'ok');};
    window.addEventListener('offline', offline);
    window.addEventListener('online', online);
    return () => {window.removeEventListener('offline', offline); window.removeEventListener('online', online);};
  }, []);
}
