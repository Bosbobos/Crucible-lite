import type {ReactNode} from 'react';
import './sheet-head.css';
import {ScreenSeal, type ScreenSealId} from './ScreenSeal';

/* Шапка листа: у каждого экрана заголовок живёт внутри листа, лист начинается сразу под верхней панелью.
   Образец — шапка «Разбора»: бровь, крупный заголовок, строка пояснения, справа действия или показатели.
   seal — печать экрана слева от заголовка: по ней видно, на каком экране лист. */
export function SheetHead({brow, title, titleId, sub, back, aside, seal, className}: {
  brow?: ReactNode;
  title: ReactNode;
  titleId?: string;
  sub?: ReactNode;
  back?: ReactNode;
  aside?: ReactNode;
  seal?: ScreenSealId;
  className?: string;
}) {
  const text = <>
    {back && <div className="sheet-head-back">{back}</div>}
    {brow && <span className="sheet-head-brow">{brow}</span>}
    <h1 id={titleId}>{title}</h1>
    {sub && <div className="sheet-head-sub">{sub}</div>}
  </>;
  return <header className={'sheet-head' + (className ? ' ' + className : '')}>
    <div className={'sheet-head-main' + (seal ? ' has-seal' : '')}>
      {seal ? <>
        <ScreenSeal screen={seal}/>
        <div className="sheet-head-text">{text}</div>
      </> : text}
    </div>
    {aside && <div className="sheet-head-aside">{aside}</div>}
  </header>;
}
