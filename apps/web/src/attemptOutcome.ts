// Единая классификация исхода завершённой попытки: «Сегодня», «Разбор» и Ритм показывают одно и то же.
export type AttemptOutcomeInput={verdicts?:string[];effective_support?:string|null};
export type OutcomeKind='win'|'solid'|'partial'|'loss'|'reviewed';
export type Outcome={kind:OutcomeKind;glyph:string;label:string};

export function classifyAttempt(h:AttemptOutcomeInput):Outcome{
  const vs:string[]=Array.isArray(h.verdicts)?h.verdicts:[];
  const supp=h.effective_support||'closed_book';
  const allClean=vs.length>0&&vs.every(v=>v==='correct'||v==='independent');
  const allGood=vs.length>0&&vs.every(v=>['correct','minor_gap','independent','assisted'].includes(v));
  const anyPositive=vs.some(v=>['correct','minor_gap','partial','independent','assisted'].includes(v));
  if(allClean&&supp!=='saw_solution')return {kind:'win',glyph:'✓',label:'Верно'};
  if(allGood&&supp!=='saw_solution')return {kind:'solid',glyph:'✓',label:supp==='with_hint'?'С подсказкой':supp==='with_theory'?'С теорией':'Мелкий пробел'};
  if(anyPositive)return {kind:'partial',glyph:'',label:'Частично'};
  return vs.includes('reviewed')||supp==='saw_solution'?{kind:'reviewed',glyph:'·',label:'Разбор решения'}:{kind:'loss',glyph:'✕',label:'Неверно'};
}

/** Задача считается решённой, если все части засчитаны без просмотра решения. */
export function isSolved(h:AttemptOutcomeInput){
  const kind=classifyAttempt(h).kind;
  return kind==='win'||kind==='solid';
}
