import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {MathText} from './MarkdownView';
import {TheoryReader} from './TheoryReader';
import {parseTheoryReference} from './StudyNavigation';
import {MathEditor} from './MathEditor';
import type {MathEditorHandle} from './MathEditor';
import {MaterialInfo} from './MaterialInfo';
import {ChoiceButtons} from './Choice';
import {Emblem} from './Emblem';

type Obj = Record<string, any>;
const labels: Record<string, string> = {independent: 'Самостоятельно', assisted: 'С помощью', reviewed: 'Разобрал решение', unfinished: 'Не закончил'};
const saveLabels: Record<string, string> = {saved: 'Сохранено', saving: 'Сохраняем…', unsaved: 'Есть несохранённый текст', error: 'Не удалось сохранить', unknown: 'Сохранение не подтверждено'};

function DraftEditor({draft, onChange, saveState, active, onSave, mode, setMode}: {
  draft: string; onChange: (text: string) => void; saveState: string; active: boolean;
  onSave: () => void; mode: string; setMode: (mode: string) => void;
}) {
  const field = useRef<MathEditorHandle>(null);
  return <section className="draft notebook" aria-label="Редактор решения">
    <div className="notebook-header"><h2>Моё решение</h2><span className={'save-state ' + saveState} role="status">{saveState === 'saved' ? '✓ ' : ''}{saveLabels[saveState]}</span></div>
    <div className="editor-toolbar">
      <div className="segmented" role="tablist" aria-label="Режим редактора">
        <button role="tab" aria-selected={mode === 'edit'} onClick={() => setMode('edit')}>Пишу</button>
        <button role="tab" aria-selected={mode === 'preview'} onClick={() => setMode('preview')}>Просмотр</button>
      </div>
      {active && mode === 'edit' && <button className="formula-button" title="Обернуть выделение в LaTeX" onMouseDown={event=>event.preventDefault()} onClick={()=>field.current?.formula()}>∑ Формула</button>}
    </div>
    <div hidden={mode!=='edit'}><MathEditor ref={field} value={draft} onChange={onChange} readOnly={!active}/></div>{mode==='preview'&&<div className="draft-preview">{draft ? <MathText text={draft}/> : <p>Здесь появится текст решения с формулами.</p>}</div>}
    <div className="editor-footnote"><details className="editor-help"><summary>Помощь редактора</summary><p>Markdown · LaTeX: <code>$x^2$</code>. Парные символы вставляются автоматически. Выделите текст и нажмите «Формула».</p></details>{active && <button onClick={onSave}>Сохранить <kbd>⌘ / Ctrl S</kbd></button>}</div>
  </section>;
}

function AttemptClock({attempt, visible}: {attempt: Obj; visible: boolean}) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!visible || attempt.state !== 'running') return;
    const timer = window.setInterval(() => tick(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [attempt.state, visible]);
  const elapsed = attempt.state === 'running' ? Math.min(45, Math.max(0, (Date.now() - Date.parse(attempt.heartbeat_at)) / 1000)) : 0;
  const seconds = Math.floor(attempt.active_seconds + elapsed);
  return <span>{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</span>;
}

export function Workspace({attempt, draft, saveState, active, visible, busy, panel, materialPending, returnLabel, readerLocation, pending, outcomes, qualities, freshness, reflection, question, restore, updatedTheory, handwriting,
  onDraft, onSave, onPause, onHelp, onCloseMaterial, onFinish, onAbandon, onToday, onOutcome, onQuality, onFreshness, onReflection, onQuestion,
  onAddQuestion, onResolve, onApprove, onRestore, onKeepServer,onCorrect}: Obj) {
  const [editorMode, setEditorMode] = useState('edit');
  const [finishing, setFinishing] = useState(false);
  const [confirmSolution, setConfirmSolution] = useState(false);
  const [correcting,setCorrecting]=useState(false),[correctionReason,setCorrectionReason]=useState('');
  const returnScroll = useRef(0);
  const helped = attempt.help?.some((item: Obj) => item.mathematical && !item.retracted);
  const materials=attempt.problem.materials||{core:!!attempt.problem.topic_id,theory:!!attempt.problem.topic_id};
  const reference=attempt.problem.theory_sections?.map(parseTheoryReference).find((ref: ReturnType<typeof parseTheoryReference>)=>ref?.topicId===attempt.problem.topic_id);
  const useUpdatedTheory=updatedTheory&&(updatedTheory.prefer||!(materials.core||materials.theory));
  const theoryKind=useUpdatedTheory?updatedTheory.kind:reference?.kind||(materials.core?'core':materials.theory?'theory':undefined);
  // Старые снимки попыток созданы, когда у каждой карточки было три подсказки.
  const hintCount=attempt.problem.hint_count ?? 3;
  const sectionNames:Record<string,string>={probability:'Вероятности',calculus:'Матанализ',linalg:'Линейная алгебра',ode:'Дифференциальные уравнения'};
  const completion = useRef<HTMLDivElement>(null);
  const resources = useRef<HTMLElement>(null);
  const frame=useRef<HTMLDivElement>(null),actions=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!actions.current)return;
    let update=0;
    const observer=new ResizeObserver(([entry])=>{
      cancelAnimationFrame(update);
      const height=entry.borderBoxSize[0].blockSize+'px';
      update=requestAnimationFrame(()=>frame.current?.style.setProperty('--desk-action-height',height));
    });
    observer.observe(actions.current);
    return()=>{observer.disconnect();cancelAnimationFrame(update);};
  },[active,finishing,materialPending,panel]);
  const solutionDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {setFinishing(false); setEditorMode('edit');}, [attempt.id]);
  useEffect(()=>{setCorrecting(false);},[attempt.revision]);
  useEffect(() => {
    if (!active) return;
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {event.preventDefault(); onSave();}
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [active, onSave]);
  useEffect(() => {
    if (confirmSolution) solutionDialog.current?.showModal();
    else solutionDialog.current?.close();
  }, [confirmSolution]);

  function openHelp(kind: string) {returnScroll.current = window.scrollY; onHelp(kind); if(!['h1','h2','h3'].includes(kind))window.scrollTo({top: 0});}
  function openTheory() {
    if (!theoryKind) return;
    returnScroll.current = window.scrollY;
    if (useUpdatedTheory) onHelp(theoryKind, updatedTheory.topicId, updatedTheory.anchor, undefined, updatedTheory.releaseId);
    else onHelp(theoryKind, undefined, reference?.anchor);
    window.scrollTo({top: 0});
  }
  function closeMaterial() {onCloseMaterial(); requestAnimationFrame(() => {if(frame.current)window.scrollTo({top:returnScroll.current});});}
  const reading=!!materialPending||!!panel&&!/^Подсказка [123]$/.test(panel.title||'');
  const joint=useRef<SVGSVGElement>(null),heading=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const mark=joint.current,header=heading.current,body=frame.current;
    if(!mark||!header||!body||reading)return;
    const text=[...header.querySelectorAll('.desk-title > *,.timer > *'),...body.querySelectorAll('.paper-heading > *,.notebook-header > *')];
    const check=()=>{
      const m=mark.getBoundingClientRect();
      mark.dataset.clear=String(m.width>0&&text.every(element=>{
        const range=document.createRange();
        range.selectNodeContents(element);
        const r=range.getBoundingClientRect();
        return !r.width||!r.height||r.right<=m.left-8||r.left>=m.right+8||r.bottom<=m.top-8||r.top>=m.bottom+8;
      }));
    };
    const observer=new ResizeObserver(check);
    for(const element of [header,body,...text])observer.observe(element);
    check();
    return()=>observer.disconnect();
  },[reading,active]);
  const editor = <DraftEditor draft={draft} onChange={onDraft} saveState={saveState} active={active} onSave={onSave} mode={editorMode} setMode={setEditorMode}/>;


  return <div className={"study-workspace trial-desk-v5"+(reading?" desk-reading":"")}>
    <nav className="workspace-navigation" aria-label="Выход из задачи" hidden={reading}>
      <button className="back-button" onClick={onToday}>{returnLabel||'← К плану'}</button>
      <span>Рабочее место</span>
    </nav>
    {restore && <div className="alert">Есть локальный черновик, который отличается от серверного.<button onClick={onRestore}>Восстановить в редактор</button><button onClick={onKeepServer}>Оставить серверную запись</button></div>}
    <div ref={frame} className="desk-frame">
    <div ref={heading} className="workspace-heading" hidden={reading}>
      <div className="desk-title">
        <div className="workspace-meta"><Emblem/><span>{sectionNames[attempt.problem.section]||attempt.problem.section} · Испытание {attempt.problem.id}</span></div>
        <h1><MathText text={attempt.problem.title} inline/></h1>
      </div>
      <div className="timer"><AttemptClock attempt={attempt} visible={visible && !reading}/>{active && <button aria-label={attempt.state === 'running' ? 'Пауза' : 'Продолжить таймер'} onClick={onPause}>{attempt.state === 'running' ? 'Ⅱ' : '▶'}</button>}{attempt.unconfirmed_seconds>1&&<details><summary>Перерыв не учтён</summary><p>{Math.floor(attempt.unconfirmed_seconds/60)} мин {Math.round(attempt.unconfirmed_seconds%60)} с не включены во время.</p></details>}<small>{attempt.state === 'completed' ? 'Завершена' : attempt.state === 'paused' ? 'На паузе' : 'Время попытки'}</small></div>
    </div>
    <div className="workspace-grid">
      <svg ref={joint} className="desk-joint" viewBox="0 0 104 28" aria-hidden="true"><path d="M0 14H41M63 14H104M18 10H32M72 10H86" fill="none"/><path d="M52 5l9 9-9 9-9-9Z"/><path d="M52 10v8m-4-4h8" fill="none"/></svg>
      <div className="problem-column">
        <div className="desk-reader" hidden={!reading}>{reading&&(materialPending||<TheoryReader material={panel} {...readerLocation} onClose={closeMaterial} assistance={active&&helped}/>)}</div>
        <div hidden={reading}>
        <section className="statement problem-paper"><div className="paper-heading"><h2>Условие</h2><MaterialInfo label="О задаче" metadata={{ID:attempt.problem.id,Навык:attempt.problem.primary_skill_id,Уровень:attempt.problem.level,Источник:attempt.problem.provenance,Публикация:attempt.problem.content_release_id}}/></div><MathText text={attempt.problem.statement}/></section>
        <section ref={resources} className="study-resources" aria-label="Помощь и материалы">
          <div className="resource-heading"><h2>Опоры</h2>{helped && <span className="help-badge">Помощь использована</span>}</div>
          <p className={hintCount ? undefined : 'no-source-hints'}>{hintCount ? 'При затруднении можно открыть подсказку или нужный раздел теории.' : 'Авторские подсказки для этой задачи отсутствуют.'}</p>
          <div className="hint-buttons">{[['h1', '1'], ['h2', '2'], ['h3', '3']].slice(0,hintCount).map(([kind, number]) => <button key={kind} aria-label={"Подсказка "+number} disabled={busy} onClick={() => openHelp(kind)}><span>Подсказка</span><b>{number}</b></button>)}</div>
          <div className="inline-hint">{panel&&/^Подсказка [123]$/.test(panel.title||'')&&<section><div className="section-heading"><h3>{panel.title}</h3><button aria-label="Закрыть подсказку" onClick={onCloseMaterial}>×</button></div><MathText text={panel.text}/></section>}</div><div className="resource-links">{theoryKind?<button disabled={busy} onClick={openTheory}><span>Теория по теме{materials.widget&&<small>Есть лаборатория</small>}</span><span>↗</span></button>:<p className="missing-material">Теория по теме ещё не добавлена</p>}<button disabled={busy} onClick={() => openHelp('tutoring')}><span>Разбор с агентом</span><span>↗</span></button></div>
          <details className="solution-disclosure"><summary>Разбор решения</summary><p>Открытие готового решения будет отмечено как помощь.</p><button disabled={busy} onClick={() => setConfirmSolution(true)}>Открыть решение</button></details>
          <p className="resource-note">Подсказки и чтение теории учитываются при оценке самостоятельности.</p>
        </section>
        </div>
      </div>
      <div className="solution-column">
        <div className="mobile-resource-shortcuts" hidden={reading}>{theoryKind&&<button disabled={busy} onClick={openTheory}>Теория по теме ↗</button>}<button onClick={() => resources.current?.scrollIntoView({behavior:'smooth',block:'start'})}>Подсказки ↓</button></div>
        {editor}
        <div hidden={reading}>{handwriting}</div>
      </div>
    </div>
        {active && !finishing && <div ref={actions} className="attempt-actions" hidden={reading}><button onClick={()=>{const discussion=document.querySelector<HTMLDetailsElement>('.discussion');if(discussion){discussion.open=true;discussion.scrollIntoView({block:'start'});discussion.querySelector('textarea')?.focus();}}}>Задать вопрос</button><button className="primary" disabled={busy} onClick={() => {setFinishing(true); requestAnimationFrame(() => completion.current?.scrollIntoView({behavior: 'smooth', block: 'center'}));}}><svg className="desk-action-mark" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 13 7 18 10 13 13 10 18 7 13 2 10 7 7Z M10 6v8M6 10h8"/></svg>Завершить попытку</button></div>}
        {((active && finishing)||correcting) && <div ref={completion} className="card completion"><div className="section-heading"><h2>{correcting?'Исправление самооценки':'Результат попытки'}</h2><button className="text-button" onClick={() => {setFinishing(false);setCorrecting(false);}}>Вернуться к решению</button></div>{helped && <p className="completion-note">Вы открывали математическую помощь. Вариант «Самостоятельно» для этой попытки недоступен.</p>}{attempt.problem.parts.map((part: Obj) => <ChoiceButtons key={part.id} label={<MathText text={part.title} inline/>} value={outcomes[part.id] || (helped ? 'assisted' : 'independent')} onChange={value=>onOutcome(part.id,value)} options={Object.entries(labels).map(([value,label])=>({value,label,disabled:value==='independent'&&helped}))}/>)}<div className="rubric-quality">{attempt.problem.parts.filter((p:Obj)=>['independent','assisted'].includes(outcomes[p.id]||'independent')).map((p:Obj)=><label key={p.id}>Качество работы · <MathText text={p.title} inline/><input type="number" aria-label={'Качество работы '+p.id+' в процентах'} min="0" max="100" step="5" value={qualities[p.id]??100} onChange={e=>onQuality(p.id,Math.max(0,Math.min(100,Number(e.target.value))))}/><small>Доля верно выполненной работы, %</small></label>)}</div><details className="freshness-assessment"><summary>Была ли задача новой до этой попытки?</summary><p>Это ваша явная отметка. Если не уверены, оставьте «Не знаю».</p>{[['statement_seen_before_attempt','Раньше видел это условие'],['solution_seen_before_attempt','Раньше видел его решение'],['worked_example_seen_before_attempt','Раньше разбирал этот пример']].map(([key,label])=><ChoiceButtons key={key} label={label} value={freshness[key]===null?'unknown':String(freshness[key])} onChange={value=>onFreshness(key,value==='unknown'?null:value==='true')} options={[{value:'unknown',label:'Не знаю'},{value:'false',label:'Нет'},{value:'true',label:'Да'}]}/>)}</details><p className="muted">Разобранное решение учитывается в пути после сохранения собственной заметки.</p><label>Что стоит запомнить?<input value={reflection} onChange={event => onReflection(event.target.value)} placeholder="Метод, первый шаг или причина ошибки"/></label><>{correcting&&<label>Причина исправления<input value={correctionReason} onChange={e=>setCorrectionReason(e.target.value)} required/></label>}<button className="primary" disabled={busy||(correcting&&!correctionReason.trim())} onClick={()=>correcting?onCorrect(correctionReason):onFinish()}>{correcting?'Подтвердить исправление':'Завершить попытку'}</button></></div>}
        {attempt.state === 'completed' && <section className="card success"><h2>Попытка сохранена</h2><p>{attempt.part_outcomes.map((part: Obj) => labels[part.outcome]).join(' · ')}</p><p>{pending ? 'Повторения пересчитываются.' : 'Результат учтён в расчёте повторений.'}</p><button onClick={onToday}>Вернуться к плану</button><button onClick={()=>setCorrecting(true)}>Исправить самооценку</button></section>}
        {active && <details className="abandon"><summary>Прервать попытку</summary><p>Черновик сохранится. Результат не попадёт в оценку навыка.</p><button disabled={busy} onClick={onAbandon}>Прервать без оценки</button></details>}
    </div>
    <details className="discussion" open={attempt.state === 'completed' ? true : undefined}><summary><span>Вопросы и разбор</span><small>{attempt.questions?.length || 0} вопросов · {attempt.reviews?.length || 0} комментариев</small></summary><div className="discussion-body">
      <div className="question-compose"><h2>Вопрос к этой попытке</h2><label>Что осталось непонятно?<textarea aria-label="Вопрос по попытке" value={question} onChange={event => onQuestion(event.target.value)} placeholder="Укажите шаг или утверждение, которое хотите разобрать"/></label><button disabled={busy || !question.trim()} onClick={onAddQuestion}>Сохранить вопрос</button></div>
      <div className="discussion-history">{attempt.questions?.map((item: Obj) => <div key={item.id} className="question"><MathText text={item.text}/><small>{item.status === 'resolved' ? 'Закрыт' : 'Открыт'}</small>{item.status !== 'resolved' && <button onClick={() => onResolve(item)}>Понял, закрыть вопрос</button>}</div>)}{attempt.reviews?.map((review: Obj) => <article className="review" key={review.id}><small>{review.actor} · редакция {review.attempt_revision}{review.stale ? ' · относится к прошлой редакции' : ''}</small><MathText text={review.text}/></article>)}{attempt.proposals?.filter((proposal: Obj) => proposal.status === 'pending').map((proposal: Obj) => <div className="proposal" key={proposal.id}><strong>Предложение: {labels[proposal.outcome]}</strong><MathText text={proposal.reason}/><button disabled={busy} onClick={() => onApprove(proposal.id)}>Подтвердить исправление</button></div>)}</div>
    </div></details>
    <dialog ref={solutionDialog} aria-labelledby="solution-title" className="confirm-dialog" onCancel={() => setConfirmSolution(false)} onClick={event => {if(event.target === event.currentTarget)setConfirmSolution(false);}}><h2 id="solution-title">Открыть готовое решение?</h2><p>Для активной попытки это будет отмечено как математическая помощь. Самостоятельный результат после этого выбрать нельзя.</p><div><button autoFocus onClick={() => setConfirmSolution(false)}>Вернуться к задаче</button><button className="primary" onClick={() => {setConfirmSolution(false); openHelp('solution');}}>Открыть</button></div></dialog>
  </div>;
}
