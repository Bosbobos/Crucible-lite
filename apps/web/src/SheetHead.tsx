import type {ReactNode} from 'react';
import './sheet-head.css';

/* Шапка листа: у каждого экрана заголовок живёт внутри листа, лист начинается сразу под верхней панелью.
   Образец — шапка «Разбора»: бровь, крупный заголовок, строка пояснения, справа действия или показатели. */
export function SheetHead({brow, title, titleId, sub, back, aside, className}: {
  brow?: ReactNode;
  title: ReactNode;
  titleId?: string;
  sub?: ReactNode;
  back?: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return <header className={'sheet-head' + (className ? ' ' + className : '')}>
    <div className="sheet-head-main">
      {back && <div className="sheet-head-back">{back}</div>}
      {brow && <span className="sheet-head-brow">{brow}</span>}
      <h1 id={titleId}>{title}</h1>
      {sub && <div className="sheet-head-sub">{sub}</div>}
    </div>
    {aside && <div className="sheet-head-aside">{aside}</div>}
  </header>;
}
