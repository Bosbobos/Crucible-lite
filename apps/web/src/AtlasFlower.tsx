import {activateRoute,routeHref} from './BrowserNavigation';
import type {Route} from './BrowserNavigation';

// Контуры и гравировка из согласованного образца Cohesion / Identity.
// Цвет лепестка i задают --petal-i-a/-b (палитра дисциплин), в скобках — прежний цвет.
export function AtlasFlower({districts,go,highlight}:{
  districts:Route[]; go:(route:Route)=>void; highlight:(district?:number)=>void;
}){
  return <svg aria-hidden="true" className="atlas-engraving" preserveAspectRatio="none" viewBox="0 0 1200 620">
    <g fill="none" stroke="#b7a47e" strokeWidth="1">
    <path d="M38 44 H1162 M38 576 H1162" opacity=".4" vectorEffect="non-scaling-stroke"/>
    <path d="M38 60 V44 H62 M1138 44 H1162 V60 M38 560 V576 H62 M1138 576 H1162 V560" vectorEffect="non-scaling-stroke"/>
    <ellipse cx="600" cy="304" opacity=".48" rx="417.24" ry="228" vectorEffect="non-scaling-stroke"/>
    <ellipse cx="600" cy="304" opacity=".19" rx="428.22" ry="234" vectorEffect="non-scaling-stroke"/></g>
<a href={routeHref(districts[0])} tabIndex={-1} className="atlas-district-0" onClick={event=>activateRoute(event,districts[0],go)} onPointerEnter={()=>highlight(0)} onPointerLeave={()=>highlight(undefined)}>
    <path className="atlas-district" d="M556.42 291.64 C448.53 275.14 324.53 219.30 354.75 119.54 C537.72 134.66 596.58 216.36 591.95 277.53 Q554.82 270.02 556.42 291.64 Z" style={{fill:'var(--petal-0-b, #3A58B7)',stroke:'var(--petal-0-a, #3A58B7)'}} fillOpacity=".024" strokeOpacity=".38" strokeWidth="1.1" vectorEffect="non-scaling-stroke"/></a>
<path className="atlas-trace" d="M546.88 279.36 C446.40 246.32 363.83 201.23 373.04 133.30 C494.11 149.50 547.07 206.35 573.53 268.78" fill="none" opacity=".18" style={{stroke:'var(--petal-0-b, #3A58B7)'}} strokeWidth="1" vectorEffect="non-scaling-stroke"/>
    <path d="M546.22 263.55 Q470.92 206.92 427.90 174.56" fill="none" opacity=".45" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/>
    <path d="M490.01 231.48 L507.77 224.43 M487.59 226.26 L499.43 221.56" fill="none" opacity=".5" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/>
    <a href={routeHref(districts[1])} tabIndex={-1} className="atlas-district-1" onClick={event=>activateRoute(event,districts[1],go)} onPointerEnter={()=>highlight(1)} onPointerLeave={()=>highlight(undefined)}>
    <path className="atlas-district" d="M608.05 277.53 C603.42 216.36 662.28 134.66 845.25 119.54 C875.47 219.30 751.47 275.14 643.58 291.64 Q645.18 270.02 608.05 277.53 Z" style={{fill:'var(--petal-1-b, #166E8F)',stroke:'var(--petal-1-a, #166E8F)'}} fillOpacity=".024" strokeOpacity=".38" strokeWidth="1.1" vectorEffect="non-scaling-stroke"/></a>
<path className="atlas-trace" d="M626.47 268.78 C652.93 206.35 705.89 149.50 826.96 133.30 C836.17 201.23 753.60 246.32 653.12 279.36" fill="none" opacity=".18" style={{stroke:'var(--petal-1-b, #166E8F)'}} strokeWidth="1" vectorEffect="non-scaling-stroke"/>
    <path d="M653.78 263.55 Q729.08 206.92 772.10 174.56" fill="none" opacity=".45" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/>
    <path d="M692.23 224.43 L709.99 231.48 M700.57 221.56 L712.41 226.26" fill="none" opacity=".5" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/>
    <a href={routeHref(districts[2])} tabIndex={-1} className="atlas-district-2" onClick={event=>activateRoute(event,districts[2],go)} onPointerEnter={()=>highlight(2)} onPointerLeave={()=>highlight(undefined)}>
    <path className="atlas-district" d="M648.56 300.00 C753.59 278.70 913.96 284.04 996.82 374.46 C832.53 420.99 697.04 373.80 634.98 322.83 Q673.10 316.98 648.56 300.00 Z" style={{fill:'var(--petal-2-b, #7450A4)',stroke:'var(--petal-2-a, #7450A4)'}} fillOpacity=".024" strokeOpacity=".38" strokeWidth="1.1" vectorEffect="non-scaling-stroke"/></a>
<path className="atlas-trace" d="M669.49 306.87 C786.31 301.33 901.61 311.29 967.23 369.20 C851.85 394.98 747.85 366.00 659.31 323.99" fill="none" opacity=".18" style={{stroke:'var(--petal-2-b, #7450A4)'}} strokeWidth="1" vectorEffect="non-scaling-stroke"/>
    <path d="M687.02 319.45 Q808.85 341.08 878.47 353.44" fill="none" opacity=".45" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/>
    <path d="M766.99 327.34 L760.21 338.75 M774.56 330.79 L770.04 338.40" fill="none" opacity=".5" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/>
    <a href={routeHref(districts[3])} tabIndex={-1} className="atlas-district-3" onClick={event=>activateRoute(event,districts[3],go)} onPointerEnter={()=>highlight(3)} onPointerLeave={()=>highlight(undefined)}>
    <path className="atlas-district" d="M621.96 328.00 C691.50 376.00 731.76 461.00 600.00 532.00 C468.24 461.00 508.50 376.00 578.04 328.00 Q600.00 346.00 621.96 328.00 Z" style={{fill:'var(--petal-3-b, #A64744)',stroke:'var(--petal-3-a, #A64744)'}} fillOpacity=".024" strokeOpacity=".38" strokeWidth="1.1" vectorEffect="non-scaling-stroke"/></a>
<path className="atlas-trace" d="M616.47 341.00 C662.22 400.00 680.52 463.00 600.00 515.00 C519.48 463.00 537.78 400.00 583.53 341.00" fill="none" opacity=".18" style={{stroke:'var(--petal-3-b, #A64744)'}} strokeWidth="1" vectorEffect="non-scaling-stroke"/>
    <path d="M600.00 354.00 Q600.00 424.00 600.00 464.00" fill="none" opacity=".45" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/>
    <path d="M610.98 398.00 L589.02 398.00 M607.32 403.00 L592.68 403.00" fill="none" opacity=".5" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/>
    <a href={routeHref(districts[4])} tabIndex={-1} className="atlas-district-4" onClick={event=>activateRoute(event,districts[4],go)} onPointerEnter={()=>highlight(4)} onPointerLeave={()=>highlight(undefined)}>
    <path className="atlas-district" d="M565.02 322.83 C502.96 373.80 367.47 420.99 203.18 374.46 C286.04 284.04 446.41 278.70 551.44 300.00 Q526.90 316.98 565.02 322.83 Z" style={{fill:'var(--petal-4-b, #137C70)',stroke:'var(--petal-4-a, #137C70)'}} fillOpacity=".024" strokeOpacity=".38" strokeWidth="1.1" vectorEffect="non-scaling-stroke"/></a>
<path className="atlas-trace" d="M540.69 323.99 C452.15 366.00 348.15 394.98 232.77 369.20 C298.39 311.29 413.69 301.33 530.51 306.87" fill="none" opacity=".18" style={{stroke:'var(--petal-4-b, #137C70)'}} strokeWidth="1" vectorEffect="non-scaling-stroke"/>
    <path d="M512.98 319.45 Q391.15 341.08 321.53 353.44" fill="none" opacity=".45" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/>
    <path d="M439.79 338.75 L433.01 327.34 M429.96 338.40 L425.44 330.79" fill="none" opacity=".5" stroke="#b7a47e" vectorEffect="non-scaling-stroke"/></svg>;
}
