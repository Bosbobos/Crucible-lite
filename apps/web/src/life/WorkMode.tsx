// Кнопка «Работа» на верхней панели и окно PIN, которое снимает режим «Работа» и открывает Жизнь.
import {useEffect, useRef, useState} from 'react';
import {lockLife, unlockLife, useWorkMode} from './privacy';

const PIN_LENGTH = 4;

/** Окно ввода PIN. Четвёртая цифра сразу отправляет код. */
export function PinDialog({open, onClose}: {open: boolean; onClose: () => void}) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setPin('');
      setError('');
      dialog.showModal();
    } else if (!open && dialog.open) dialog.close();
  }, [open]);

  async function submit(code: string) {
    if (code.length !== PIN_LENGTH || busy) return;
    setBusy(true);
    setError('');
    try {
      await unlockLife(code);
      onClose();
    } catch (e: any) {
      setPin('');
      setError(e?.status === 403 ? 'Неверный PIN' : e?.message || 'Не удалось открыть Жизнь');
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      className="confirm-dialog work-pin-dialog"
      aria-labelledby="work-pin-title"
      onCancel={onClose}
      onClick={event => {if (event.target === event.currentTarget) onClose();}}
    >
      <form onSubmit={event => {event.preventDefault(); void submit(pin);}}>
        <h2 id="work-pin-title">Открыть Жизнь</h2>
        <p>Включён режим «Работа»: личные записи скрыты. Введите PIN, чтобы их показать.</p>
        <input
          className="work-pin-input"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          maxLength={PIN_LENGTH}
          aria-label="PIN"
          aria-invalid={Boolean(error)}
          value={pin}
          disabled={busy}
          onChange={event => {
            const next = event.target.value.replace(/\D/g, '').slice(0, PIN_LENGTH);
            setPin(next);
            setError('');
            if (next.length === PIN_LENGTH) void submit(next);
          }}
        />
        <p className="work-pin-error" role="alert">{error}</p>
        <div className="button-row">
          <button type="button" onClick={onClose}>Отмена</button>
          <button type="submit" className="primary" disabled={busy || pin.length !== PIN_LENGTH}>Открыть</button>
        </div>
      </form>
    </dialog>
  );
}

/** «Работа»: нажатие скрывает Жизнь; если она уже скрыта — спрашивает PIN и открывает. */
export function WorkModeButton() {
  const workMode = useWorkMode();
  const [pinOpen, setPinOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const unknown = workMode === null;

  async function toggle() {
    if (workMode) {setPinOpen(true); return;}
    setBusy(true);
    try {await lockLife();} catch { /* режим не изменился; кнопка остаётся как была */ } finally {setBusy(false);}
  }

  return (
    <>
      <button
        type="button"
        className={'quiet topbar-work-btn' + (workMode ? ' on' : '')}
        aria-pressed={Boolean(workMode)}
        disabled={unknown || busy}
        title={unknown ? 'Сервис Жизни недоступен' : workMode ? 'Режим «Работа»: Жизнь скрыта. Нажмите и введите PIN, чтобы открыть' : 'Скрыть Жизнь: режим «Работа»'}
        onClick={() => void toggle()}
      >
        <span className="topbar-work-dot" aria-hidden="true" />
        <span>Работа</span>
      </button>
      <PinDialog open={pinOpen} onClose={() => setPinOpen(false)} />
    </>
  );
}
