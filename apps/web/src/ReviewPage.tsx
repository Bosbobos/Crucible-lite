// Разбор: шапка с HUD, журнал ошибок, вопросы по задачам и летопись завершённых попыток (язык v8).
import type {Obj} from './api';
import type {Route} from './BrowserNavigation';
import {ErrorLog, SectionFilter, Segments, Sigil, disciplineStyle} from './ErrorLog';
import type {ErrorNote} from './ErrorLog';
import {MathText} from './MarkdownView';
import {sections} from './studyLabels';
import type {useErrorNotes} from './usePracticeLists';
import {SUPPORT_LABELS, VERDICT_LABELS} from './Workspace';
import './review-v8.css';

type ErrorNotePatch={rule_text?:string;status?:'open'|'closed'};
type ReviewTab='errors'|'questions'|'history';
type Outcome={kind:'win'|'solid'|'partial'|'loss'|'reviewed';glyph:string;label:string};

export function classifyAttempt(h:Obj):Outcome{
  const vs:string[]=Array.isArray(h.verdicts)?h.verdicts:[];
  const supp=h.effective_support||'closed_book';
  const allClean=vs.length>0&&vs.every(v=>v==='correct'||v==='independent');
  const allGood=vs.length>0&&vs.every(v=>['correct','minor_gap','independent','assisted'].includes(v));
  const anyPositive=vs.some(v=>['correct','minor_gap','partial','independent','assisted'].includes(v));
  if(allClean&&supp!=='saw_solution')return {kind:'win',glyph:'✓',label:'Верно'};
  if(allGood&&supp!=='saw_solution')return {kind:'solid',glyph:'✓',label:'Мелкий пробел'};
  if(anyPositive)return {kind:'partial',glyph:'',label:'Частично'};
  return vs.includes('reviewed')||supp==='saw_solution'?{kind:'reviewed',glyph:'·',label:'Разбор решения'}:{kind:'loss',glyph:'✕',label:'Неверно'};
}

function OutcomeMark({outcome,title}:{outcome:Outcome;title?:string}){
  return <span className={'rv-outcome is-'+outcome.kind} title={title||outcome.label} aria-label={outcome.label} role="img"><b aria-hidden="true">{outcome.glyph}</b></span>;
}

function dayLabel(iso?:string){
  if(!iso)return 'Без даты';
  const d=new Date(iso),today=new Date();
  const key=(x:Date)=>x.getFullYear()*10000+x.getMonth()*100+x.getDate();
  const yesterday=new Date(today);yesterday.setDate(today.getDate()-1);
  if(key(d)===key(today))return 'Сегодня';
  if(key(d)===key(yesterday))return 'Вчера';
  return d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',...(d.getFullYear()!==today.getFullYear()?{year:'numeric'}:{})});
}

const DAY=86400000;

export function ReviewPage({route,go,history,questions,errorNotes,busy,onOpenAttempt,onUpdateErrorNote}:{
  route:Route;go:(next:Route,replace?:boolean)=>void;history:Obj[];questions:Obj[];
  errorNotes:ReturnType<typeof useErrorNotes>;busy:boolean;
  onOpenAttempt:(id:string)=>void;onUpdateErrorNote:(note:ErrorNote,patch:ErrorNotePatch)=>Promise<void>;
}){
  const tab:ReviewTab=route.reviewTab||'errors';
  const notes=errorNotes.notes;
  const openNotes=notes.filter(n=>n.status==='open');
  const closedRecent=notes.filter(n=>n.status==='closed'&&n.closed_at&&Date.now()-new Date(n.closed_at).getTime()<=30*DAY);
  const closedByRepeat=closedRecent.filter(n=>n.closed_by_attempt_id).length;
  const completed=history.filter(h=>h.state==='completed');
  const last10=completed.slice(0,10).map(classifyAttempt);
  const clean=last10.filter(o=>o.kind==='win'||o.kind==='solid').length;
  const attemptById=new Map(history.map(h=>[h.id,h]));
  const switchTab=(next:ReviewTab)=>go({page:'review',reviewTab:next,section:route.section,status:route.status},true);

  const hud=[
    {label:'Ловушки',ratio:`${openNotes.length}/${notes.length}`,value:openNotes.length,unit:'открыто',total:notes.length,filled:openNotes.length,caption:notes.length?`${notes.length-openNotes.length} уже закрыты`:'Записей пока нет'},
    {label:'Закрыто',ratio:'30 дн',value:closedRecent.length,unit:'за 30 дн',total:Math.max(notes.length,1),filled:closedRecent.length,caption:closedRecent.length?`Повтором ${closedByRepeat} · вручную ${closedRecent.length-closedByRepeat}`:'Закрываются повтором навыка'},
    {label:'Вопросы',ratio:String(questions.length),value:questions.length,unit:'ждут',total:Math.max(questions.length,5),filled:questions.length,caption:questions.length?'Ждут разбора в попытке':'Открытых вопросов нет'},
    {label:'Форма',ratio:`${clean}/${last10.length||10}`,value:clean,unit:'чистых',total:10,filled:clean,caption:last10.length?`Из последних ${last10.length} попыток`:'Попыток пока нет'},
  ];
  const tabs:[ReviewTab,string,number][]=[['errors','Журнал ошибок',openNotes.length],['questions','Вопросы',questions.length],['history','История попыток',completed.length]];

  const questionContext=(q:Obj)=>attemptById.get(q.attempt_id);

  const questionsPreview=questions.length>0&&<section className="rv-sheet rv-panel" aria-labelledby="rv-questions-mini">
    <header className="rv-panel-head">
      <h2 id="rv-questions-mini">Вопросы ждут</h2>
      <button type="button" className="rv-link" onClick={()=>switchTab('questions')}>Все →</button>
    </header>
    <div className="rv-qmini">
      {questions.slice(0,3).map(q=>{const h=questionContext(q);return <button type="button" key={q.id} onClick={()=>onOpenAttempt(q.attempt_id)}>
        <Sigil section={h?.section} small/><span><MathText text={q.text} inline/></span>
      </button>;})}
    </div>
  </section>;

  return <div className="rv">
    <section className="rv-sheet rv-head" aria-labelledby="rv-title">
      <span className="rv-corners" aria-hidden="true"/>
      <div className="rv-head-grid">
        <div>
          <div className="rv-brow">✦ Разбор · последние 30 дней</div>
          <h1 id="rv-title">Разбор</h1>
          <p>Ловушки, в которые вы уже попадали, вопросы к проверке и летопись завершённых попыток.</p>
        </div>
        <div className="rv-hud" aria-label="Сводка разбора">
          {hud.map((cell,i)=><div key={cell.label}>
            <div className="rv-hud-label"><span><em>{String(i+1).padStart(2,'0')}</em>{cell.label}</span><span>{cell.ratio}</span></div>
            <div className="rv-hud-value">{cell.value}<small>{cell.unit}</small></div>
            <Segments total={cell.total} filled={cell.filled}/>
            <div className="rv-hud-caption">{cell.caption}</div>
          </div>)}
        </div>
      </div>
      <div className="rv-tabs" role="tablist" aria-label="Раздел разбора">
        {tabs.map(([id,label,count])=><button key={id} type="button" role="tab" aria-selected={tab===id} className={tab===id?'is-on':''} onClick={()=>switchTab(id)}>
          {label}<span className="rv-tab-count" aria-hidden="true">{count}</span>
        </button>)}
      </div>
    </section>

    {tab==='errors'&&<ErrorLog
      notes={notes}
      summary={errorNotes.summary}
      loading={errorNotes.loading}
      busy={busy}
      section={route.section||''}
      status={route.status||'open'}
      sections={sections}
      attempts={history}
      aside={questionsPreview}
      onSection={section=>go({...route,section},true)}
      onStatus={status=>go({...route,status},true)}
      onOpenAttempt={onOpenAttempt}
      onUpdate={onUpdateErrorNote}
    />}

    {tab==='questions'&&<section className="rv-grid" aria-label="Вопросы по задачам">
      <div className="rv-list">
        {questions.length===0?<section className="rv-sheet rv-empty">Открытых вопросов нет.</section>:questions.map((q,i)=>{
          const h=questionContext(q);
          return <article key={q.id} className="rv-sheet rv-card rv-question" style={disciplineStyle(h?.section)}>
            <span className="rv-corner" aria-hidden="true"/>
            <header className="rv-card-head">
              <Sigil section={h?.section}/>
              <span className="rv-brow">{h?[sections[h.section]||h.section,h.problem_id].filter(Boolean).join(' · '):'Попытка'}</span>
              <span className="rv-status">Ждёт разбора</span>
            </header>
            {h?.title&&<h3 className="rv-task"><MathText text={h.title} inline/></h3>}
            <div className="rv-question-text"><MathText text={q.text}/></div>
            <footer className="rv-actions">
              <button type="button" className={i===0?'rv-primary':'rv-link'} onClick={()=>onOpenAttempt(q.attempt_id)}>Открыть попытку →</button>
              <span className="rv-meta">Закрыть вопрос можно в самой попытке</span>
            </footer>
          </article>;
        })}
      </div>
      <aside className="rv-side">
        <section className="rv-sheet rv-panel">
          <header className="rv-panel-head"><h2>Как это работает</h2></header>
          <p className="rv-side-note">Вопросы связаны с попытками. После разбора их можно закрыть вручную.</p>
        </section>
      </aside>
    </section>}

    {tab==='history'&&(()=>{
      const sectionIds=Object.keys(sections).filter(id=>completed.some(h=>h.section===id));
      const visible=completed.filter(h=>!route.section||h.section===route.section);
      let lastDay='';
      return <section className="rv-history" aria-label="История попыток">
        <div className="rv-filters"><SectionFilter value={route.section||''} ids={sectionIds} sections={sections} onChange={section=>go({...route,section},true)}/></div>
        <section className="rv-sheet rv-ledger">
          <span className="rv-corners" aria-hidden="true"/>
          <header className="rv-ledger-head">
            <h2>Летопись испытаний</h2>
            {last10.length>0&&<>
              <span className="rv-ledger-label">Последние {last10.length}</span>
              <div className="rv-form" aria-label="Последние результаты">
                {completed.slice(0,10).map(h=><OutcomeMark key={h.id} outcome={classifyAttempt(h)} title={`${h.problem_id} · ${classifyAttempt(h).label}`}/>)}
              </div>
            </>}
            <div className="rv-legend" aria-hidden="true">
              {([['win','✓','верно'],['solid','✓','мелкий пробел'],['partial','','частично'],['loss','✕','неверно'],['reviewed','·','разбор решения']] as const).map(([kind,glyph,label])=>
                <span key={kind}><span className={'rv-outcome is-'+kind}><b>{glyph}</b></span>{label}</span>)}
            </div>
          </header>
          {visible.length===0?<p className="rv-empty">Завершённых попыток по этому фильтру пока нет.</p>:<div className="rv-ledger-rows">
            {visible.map(h=>{
              const outcome=classifyAttempt(h);
              const day=dayLabel(h.completed_at);const showDay=day!==lastDay;lastDay=day;
              const mins=h.active_seconds>=60?`${Math.round(h.active_seconds/60)} мин`:h.active_seconds>0?`${h.active_seconds} с`:'';
              const verdicts=(h.verdicts||[]).filter(Boolean).map((v:string)=>VERDICT_LABELS[v]||v).join(', ');
              return <div key={h.id} className="rv-ledger-item">
                {showDay&&<div className="rv-day">{day}</div>}
                <button type="button" className="rv-row" onClick={()=>onOpenAttempt(h.id)}>
                  <OutcomeMark outcome={outcome}/>
                  <Sigil section={h.section}/>
                  <span className="rv-row-main">
                    <span className="rv-row-id">{h.problem_id}{h.level?` · уровень ${h.level}`:''}</span>
                    <span className="rv-row-title"><MathText text={h.title} inline/></span>
                  </span>
                  <span className="rv-row-verdict">
                    <span>{verdicts||outcome.label}</span>
                    {h.effective_support&&<small>{SUPPORT_LABELS[h.effective_support]||h.effective_support}</small>}
                  </span>
                  <span className="rv-row-time">{mins}{h.completed_at&&<small>{new Date(h.completed_at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</small>}</span>
                  <span className="rv-row-go" aria-hidden="true">→</span>
                </button>
              </div>;
            })}
          </div>}
        </section>
      </section>;
    })()}
  </div>;
}
