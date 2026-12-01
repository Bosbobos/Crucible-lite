import {useContext, useEffect, useMemo, useRef, useState} from 'react';
import type {KeyboardEvent} from 'react';
import {TheoryCodeContext, TheoryMaterialContext} from './TheoryCodeModel';
import type {CodeRunResult} from './TheoryCodeModel';

export type AsdCodeBlockData = {
  id: string;
  title?: string;
  code: string;
  stdin?: string;
  expected_output: string;
  note?: string;
  time_limit_ms?: number;
};

type ViewMode = 'original' | 'custom';

function normalizeOut(value: string): string {
  return (value || '').replace(/\r\n/g, '\n').trimEnd();
}

export function InteractiveCodeBlock({data}: {data: AsdCodeBlockData}) {
  const controller = useContext(TheoryCodeContext);
  const material = useContext(TheoryMaterialContext);
  const topicId = material.topicId || '';
  const materialKind = material.materialKind || 'theory';
  const saved = controller && topicId ? controller.find(topicId, materialKind, data.id) : undefined;

  const originalCode = data.code || '';
  const originalStdin = data.stdin || '';
  const expectedOut = data.expected_output ?? '';

  const [mode, setMode] = useState<ViewMode>(() => (saved ? 'custom' : 'original'));
  const [customCode, setCustomCode] = useState<string>(() => saved?.code ?? originalCode);
  const [customStdin, setCustomStdin] = useState<string>(() => saved?.stdin_text ?? originalStdin);
  const [customRun, setCustomRun] = useState<CodeRunResult | null>(() => saved?.last_run ?? null);
  const [originalRun, setOriginalRun] = useState<CodeRunResult | null>(null);
  const [showStdin, setShowStdin] = useState<boolean>(() => Boolean((saved?.stdin_text ?? originalStdin).trim()));
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [copied, setCopied] = useState(false);

  const hydratedRef = useRef<string>('');
  const userTouchedModeRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);
  const latestCustomRef = useRef({code: customCode, stdin: customStdin, run: customRun});
  latestCustomRef.current = {code: customCode, stdin: customStdin, run: customRun};

  useEffect(() => {
    const key = `${topicId}:${materialKind}:${data.id}:${saved?.revision ?? 0}`;
    if (hydratedRef.current === key) return;
    const isInitialLoad = !hydratedRef.current;
    hydratedRef.current = key;
    if (saved) {
      if (!dirty) {
        setCustomCode(saved.code);
        setCustomStdin(saved.stdin_text);
        setCustomRun(saved.last_run);
        if (saved.stdin_text.trim()) setShowStdin(true);
      }
      if (isInitialLoad && !userTouchedModeRef.current) {
        setMode('custom');
      }
    }
  }, [topicId, materialKind, data.id, saved, dirty]);

  useEffect(() => () => {
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
  }, []);

  const canPersist = Boolean(controller && topicId);

  async function persistNow(nextCode: string, nextStdin: string, nextRun: CodeRunResult | null) {
    if (!controller || !topicId) return;
    setSaving(true);
    setSaveError('');
    try {
      await controller.save({
        topicId,
        materialKind,
        blockId: data.id,
        code: nextCode,
        stdinText: nextStdin,
        lastRun: nextRun,
      });
      setDirty(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Не удалось сохранить правки');
    } finally {
      setSaving(false);
    }
  }

  function scheduleSave(nextCode: string, nextStdin: string, nextRun: CodeRunResult | null) {
    if (!canPersist) return;
    setDirty(true);
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      void persistNow(nextCode, nextStdin, nextRun);
    }, 800);
  }

  function handleCodeChange(next: string) {
    setMode('custom');
    setCustomCode(next);
    scheduleSave(next, customStdin, customRun);
  }

  function handleStdinChange(next: string) {
    setMode('custom');
    setCustomStdin(next);
    scheduleSave(customCode, next, customRun);
  }

  async function handleRun() {
    if (!controller) return;
    const activeCode = mode === 'original' ? originalCode : customCode;
    const activeStdin = mode === 'original' ? originalStdin : customStdin;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setRunning(true);
    setSaveError('');
    try {
      const result = await controller.run(activeCode, activeStdin, data.time_limit_ms ?? 2000);
      if (mode === 'original') {
        setOriginalRun(result);
      } else {
        setCustomRun(result);
        await persistNow(activeCode, activeStdin, result);
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Не удалось выполнить код');
    } finally {
      setRunning(false);
    }
  }

  async function handleReset() {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setSaveError('');
    if (controller && topicId && saved) {
      setSaving(true);
      try {
        await controller.reset(topicId, materialKind, data.id);
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : 'Не удалось сбросить блок');
        setSaving(false);
        return;
      }
      setSaving(false);
    }
    setCustomCode(originalCode);
    setCustomStdin(originalStdin);
    setCustomRun(null);
    setDirty(false);
    setMode('original');
    setShowStdin(Boolean(originalStdin.trim()));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      void handleRun();
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const value = target.value;
      const next = value.slice(0, start) + '    ' + value.slice(end);
      handleCodeChange(next);
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  }

  async function handleCopy() {
    const text = mode === 'original' ? originalCode : customCode;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* Clipboard может быть недоступен в некоторых контекстах */
    }
  }

  const displayedCode = mode === 'original' ? originalCode : customCode;
  const displayedStdin = mode === 'original' ? originalStdin : customStdin;
  const activeRun = mode === 'original' ? originalRun : customRun;
  const lineCount = useMemo(() => Math.max(4, Math.min(24, displayedCode.split('\n').length + 1)), [displayedCode]);
  const hasCustomState = Boolean(saved || dirty || customCode !== originalCode || customStdin !== originalStdin);
  const isOriginalLocked = mode === 'original' && hasCustomState;
  const outputChanged = Boolean(
    activeRun &&
    activeRun.ok &&
    normalizeOut(activeRun.stdout) !== normalizeOut(expectedOut)
  );

  const statusText = saveError
    ? saveError
    : saving
      ? 'Сохранение…'
      : dirty
        ? 'Есть несохранённые правки'
        : isOriginalLocked
          ? 'Просмотр оригинала (переключитесь на «Моя версия» для правки)'
          : saved
            ? 'Сохранено в вашей версии'
            : 'Эталон конспекта';

  return (
    <section className="asd-code-block" data-theory-ui="true" aria-label={data.title || 'Интерактивный код Python'}>
      <header className="asd-code-head">
        <div className="asd-code-title-row">
          <span className="asd-code-lang">Python 3</span>
          {data.title && <h4 className="asd-code-title">{data.title}</h4>}
        </div>
        <div className="asd-code-mode-switch" role="group" aria-label="Версия кода">
          <button
            type="button"
            className="asd-pill"
            aria-pressed={mode === 'original'}
            onClick={() => {userTouchedModeRef.current = true; setMode('original');}}
          >
            Оригинал
          </button>
          <button
            type="button"
            className="asd-pill"
            aria-pressed={mode === 'custom'}
            onClick={() => {userTouchedModeRef.current = true; setMode('custom');}}
          >
            Моя версия{hasCustomState ? ' •' : ''}
          </button>
        </div>
      </header>

      <div className="asd-code-editor-wrap">
        <textarea
          className="asd-code-textarea"
          value={displayedCode}
          rows={lineCount}
          readOnly={isOriginalLocked}
          spellCheck={false}
          aria-label="Редактор Python-кода"
          onChange={e => {if (!isOriginalLocked) handleCodeChange(e.target.value);}}
          onKeyDown={handleKeyDown}
        />
      </div>

      {showStdin && (
        <div className="asd-code-stdin-wrap">
          <label className="asd-code-stdin-label">
            <span>Стандартный ввод (stdin)</span>
            <textarea
              className="asd-code-stdin"
              rows={Math.max(2, Math.min(6, displayedStdin.split('\n').length))}
              value={displayedStdin}
              readOnly={isOriginalLocked}
              spellCheck={false}
              placeholder="Данные для input() / sys.stdin"
              onChange={e => {if (!isOriginalLocked) handleStdinChange(e.target.value);}}
            />
          </label>
        </div>
      )}

      <div className="asd-code-toolbar">
        <div className="asd-code-actions">
          <button
            type="button"
            className="asd-action"
            disabled={running || !controller}
            onClick={() => void handleRun()}
          >
            {running ? 'Выполняется…' : '▶ Запустить (⌘↵)'}
          </button>
          <button type="button" className="asd-pill" onClick={() => setShowStdin(s => !s)}>
            {showStdin ? 'Скрыть stdin' : 'Ввод (stdin)'}
          </button>
          <button type="button" className="asd-pill" onClick={() => void handleCopy()}>
            {copied ? 'Скопировано' : 'Копировать'}
          </button>
          {hasCustomState && (
            <button type="button" className="asd-pill asd-pill-danger" disabled={saving} onClick={() => void handleReset()}>
              Вернуть оригинал
            </button>
          )}
        </div>
        <span className={'asd-code-save-state' + (saveError ? ' is-error' : '')}>{statusText}</span>
      </div>

      <div className="asd-code-output" aria-live="polite">
        <div className="asd-code-output-head">
          <span>
            {activeRun
              ? `Результат запуска (${activeRun.status} · ${activeRun.elapsed_ms} мс)`
              : 'Предвычисленный вывод оригинала'}
          </span>
          {outputChanged && <span className="asd-code-diff-badge">Отличается от оригинала</span>}
        </div>
        {activeRun ? (
          <>
            {activeRun.stdout && <pre className="asd-code-stdout">{activeRun.stdout}</pre>}
            {activeRun.stderr && <pre className="asd-code-stderr">{activeRun.stderr}</pre>}
            {!activeRun.ok && activeRun.error_message && (
              <p className="asd-code-error-msg">
                {activeRun.error_type ? `${activeRun.error_type}: ` : ''}
                {activeRun.error_message}
              </p>
            )}
            {activeRun.ok && !activeRun.stdout && !activeRun.stderr && (
              <p className="asd-code-empty-out">(программа завершилась без вывода в stdout)</p>
            )}
          </>
        ) : (
          <pre className="asd-code-stdout">{expectedOut || '(пустой вывод)'}</pre>
        )}
      </div>

      {data.note && <p className="asd-code-note">{data.note}</p>}
    </section>
  );
}
