import type {AtlasMaterial, AtlasProblem, AtlasTopic} from './LibraryAtlasModel';
export type Availability='ready'|'loading'|'error'|'unmapped';
export function practiceTarget(topic:AtlasTopic,availability:Availability,problems:AtlasProblem[],attempt:{id:string;state:string;problem:AtlasProblem}|null) {
  if(availability!=='ready')return {kind:availability} as const;
  // Соответствие доказывается опубликованным skill ID, а не названием/наличием попытки.
  if(attempt&&['running','paused'].includes(attempt.state)&&topic.skills.includes(attempt.problem.primary_skill_id))return {kind:'resume',attemptId:attempt.id} as const;
  return {kind:problems.length?'browse':'unavailable'} as const;
}
export function theoryTarget(availability:Availability,materials:AtlasMaterial[],marks:Record<string,{material:string;chapter?:number}>) {
  if(availability!=='ready')return {kind:availability} as const;
  const available=materials.filter(m=>m.materials.core||m.materials.theory);
  const bookmark=available.find(m=>marks[m.id]&&m.materials[marks[m.id].material as 'core'|'theory']);
  if(bookmark)return {kind:'resume',id:bookmark.id} as const;
  if(available.length===1)return {kind:'open',id:available[0].id} as const;
  return {kind:available.length?'choose':'unavailable'} as const;
}
export type Rect={left:number;top:number;right:number;bottom:number};
// Placement всегда остаётся у trigger: shift ограничен, ни одна позиция не накрывает его.
export function placeTopicSheet(anchor:Rect,boundary:Rect,width:number,height:number) {
  const gap=12,pad=16,maxShift=24;
  const b={left:boundary.left+pad,right:boundary.right-pad,top:boundary.top+pad,bottom:boundary.bottom-pad};
  const candidates=[{left:anchor.left,top:anchor.bottom+gap},{left:anchor.left,top:anchor.top-gap-height},
    {left:anchor.right+gap,top:anchor.top},{left:anchor.left-gap-width,top:anchor.top}];
  for(const candidate of candidates){
    const left=Math.max(b.left,Math.min(candidate.left,b.right-width)),top=Math.max(b.top,Math.min(candidate.top,b.bottom-height));
    if(Math.abs(left-candidate.left)>maxShift||Math.abs(top-candidate.top)>maxShift)continue;
    if(left<b.left||left+width>b.right||top<b.top||top+height>b.bottom)continue;
    if(left<anchor.right+gap&&left+width>anchor.left-gap&&top<anchor.bottom+gap&&top+height>anchor.top-gap)continue;
    return {left,top};
  }
  return null;
}
