// Режим «Работа» (Work Mode): личное пространство Жизни скрыто на сервере.
// Одно состояние на всё приложение: кнопка «Работа» на верхней панели, Покои и секция Жизни в Настройках.
import {useEffect, useSyncExternalStore} from 'react';
import {api, uid} from '../api';

/** null — ещё не знаем (сервис Life не ответил). */
let workMode: boolean | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(next: boolean | null) {
  if (workMode === next) return;
  workMode = next;
  listeners.forEach(fn => fn());
}

/** Текущее известное значение режима (null — ещё не знаем). */
export const currentWorkMode = () => workMode;

/** Режим, который уже пришёл с сервера другим запросом (bootstrap Жизни). */
export const noteWorkMode = (value: boolean) => set(value);

/** Перечитывает режим с сервера (один запрос на всех подписчиков). */
export function refreshWorkMode(): Promise<void> {
  if (!loading) {
    loading = api('life/privacy', 'GET')
      .then((r: {work_mode: boolean}) => set(Boolean(r.work_mode)))
      .catch(() => {})
      .finally(() => {loading = null;});
  }
  return loading;
}

/** Включает режим «Работа»: личное скрывается сразу, без PIN. */
export async function lockLife(): Promise<void> {
  const r = await api('life/privacy', 'POST', {command_id: uid(), work_mode: true});
  set(Boolean(r.work_mode));
}

/** Снимает режим «Работа»: сервер проверяет PIN. */
export async function unlockLife(pin: string): Promise<void> {
  const r = await api('life/privacy', 'POST', {command_id: uid(), work_mode: false, pin});
  set(Boolean(r.work_mode));
}

/** Текущий режим; первый подписчик запрашивает его у сервера. */
export function useWorkMode(enabled = true): boolean | null {
  const value = useSyncExternalStore(
    fn => {listeners.add(fn); return () => {listeners.delete(fn);};},
    () => workMode,
    () => null,
  );
  useEffect(() => {
    if (enabled && workMode === null) void refreshWorkMode();
  }, [enabled]);
  return value;
}
