import type {CSSProperties} from 'react';
// Оригинальные векторные построения из контракта v5. Только геометрия;
// явные ключи — существующие навигационные группы LibraryAtlasModel, не demo titles.
export const atlasGeometry: Record<string,{supports:string[];regions:Record<string,{id:string;path:string;label:number[];fragment:string}>}> = {
  "linalg": {
    "supports": [
      "M170 172 L214 448 L550 514 L834 284 L614 78",
      "M226 328 L348 370 M730 406 L786 454 M345 98 L464 435"
    ],
    "regions": {
      "spaces": {
        "id": "la-spaces",
        "path": "M170 172 L345 98 L420 264 L226 328 Z",
        "label": [
          15,
          29
        ],
        "fragment": "145 75 300 280"
      },
      "determinants": {
        "id": "la-determinants",
        "path": "M345 98 L614 78 L696 216 L420 264 Z",
        "label": [
          48,
          12
        ],
        "fragment": "320 55 400 235"
      },
      "spectrum": {
        "id": "la-spectrum",
        "path": "M696 216 L834 284 L730 406 L570 310 Z",
        "label": [
          85,
          39
        ],
        "fragment": "545 190 315 240"
      },
      "forms": {
        "id": "la-forms",
        "path": "M420 264 L696 216 L570 310 L464 435 L348 370 Z",
        "label": [
          78,
          73
        ],
        "fragment": "320 190 400 270"
      },
      "projection": {
        "id": "la-projection",
        "path": "M214 448 L464 405 L786 454 L550 514 Z",
        "label": [
          30,
          83
        ],
        "fragment": "190 380 620 160"
      }
    }
  },
  "calculus": {
    "supports": [
      "M153 398 C271 61 339 139 442 308 S617 353 689 228 S787 195 870 349",
      "M201 411 L794 411",
      "M489 355 L489 411 M524 362 L524 411 M559 356 L559 411"
    ],
    "regions": {
      "limits": {
        "id": "ca-limits",
        "path": "M140 360 C160 270 190 160 280 168 L290 220 C230 216 215 298 200 368 Z",
        "label": [
          13,
          43
        ],
        "fragment": "115 140 200 250"
      },
      "derivatives": {
        "id": "ca-derivatives",
        "path": "M280 168 C345 126 380 180 425 240 L390 285 C350 238 318 200 290 220 Z",
        "label": [
          35,
          17
        ],
        "fragment": "255 100 195 210"
      },
      "extrema": {
        "id": "ca-extrema",
        "path": "M425 240 C476 312 530 326 590 284 L612 338 C526 390 447 361 390 285 Z",
        "label": [
          51,
          79
        ],
        "fragment": "365 215 275 200"
      },
      "integrals": {
        "id": "ca-integrals",
        "path": "M590 284 C638 246 652 154 714 151 L732 211 C692 213 690 298 612 338 Z",
        "label": [
          72,
          12
        ],
        "fragment": "565 125 195 240"
      },
      "multivariable": {
        "id": "ca-multivariable",
        "path": "M714 151 C774 140 820 200 851 272 L807 306 C782 246 756 208 732 211 Z",
        "label": [
          87,
          58
        ],
        "fragment": "690 115 185 215"
      }
    }
  },
  "probability": {
    "supports": [
      "M190 169 L343 107 L400 90 M597 90 L657 107 L784 170",
      "M462 430 L360 476 M545 430 L650 476",
      "M224 231 L480 302 L753 235"
    ],
    "regions": {
      "outcomes": {
        "id": "pr-outcomes",
        "path": "M462 430 L480 302 L527 297 L545 430 Z",
        "label": [
          50,
          83
        ],
        "fragment": "435 270 140 190"
      },
      "distributions": {
        "id": "pr-distributions",
        "path": "M480 302 L224 231 L188 169 L454 239 Z",
        "label": [
          16,
          49
        ],
        "fragment": "160 140 345 190"
      },
      "expectation": {
        "id": "pr-expectation",
        "path": "M454 239 L343 107 L400 90 L499 220 Z",
        "label": [
          31,
          12
        ],
        "fragment": "315 65 210 200"
      },
      "conditional": {
        "id": "pr-conditional",
        "path": "M527 297 L579 239 L784 170 L753 235 Z",
        "label": [
          85,
          49
        ],
        "fragment": "500 145 310 180"
      },
      "limits-statistics": {
        "id": "pr-limits-statistics",
        "path": "M499 220 L597 90 L657 107 L579 239 L527 297 L480 302 Z",
        "label": [
          66,
          12
        ],
        "fragment": "455 65 230 260"
      }
    }
  },
  "discrete": {
    "supports": [
      "M148 205 L301 425 L685 429 L827 346 L678 136 L443 107 L148 205",
      "M273 140 L410 262 L473 405 M320 224 L301 425 M548 273 L685 429 M724 228 L685 429"
    ],
    "regions": {
      "counting": {
        "id": "ds-counting",
        "path": "M148 205 L273 140 L320 224 L209 282 Z M177 208 L261 165 L288 217 L217 251 Z",
        "label": [
          13,
          39
        ],
        "fragment": "120 115 225 195"
      },
      "recurrence": {
        "id": "ds-recurrence",
        "path": "M273 140 L443 107 L476 181 L320 224 Z M309 153 L428 132 L445 168 L331 198 Z",
        "label": [
          39,
          10
        ],
        "fragment": "245 80 260 170"
      },
      "graphs": {
        "id": "ds-graphs",
        "path": "M476 181 L678 136 L724 228 L548 273 Z M511 195 L666 164 L692 215 L557 243 Z",
        "label": [
          75,
          18
        ],
        "fragment": "450 110 300 190"
      },
      "algorithms": {
        "id": "ds-algorithms",
        "path": "M209 282 L410 262 L548 273 L473 405 L301 425 Z M249 304 L402 287 L506 295 L457 379 L317 397 Z",
        "label": [
          34,
          83
        ],
        "fragment": "180 235 395 220"
      },
      "probabilistic-dp": {
        "id": "ds-probabilistic-dp",
        "path": "M548 273 L724 228 L827 346 L685 429 L473 405 Z M563 297 L713 258 L785 340 L681 398 L518 381 Z",
        "label": [
          84,
          74
        ],
        "fragment": "445 200 410 255"
      }
    }
  },
  "ode": {
    "supports": [
      "M175 153 C347 108 547 40 828 70",
      "M178 426 C379 448 625 535 853 499",
      "M237 217 C412 190 638 185 829 216",
      "M244 334 C410 327 630 364 834 350"
    ],
    "regions": {
      "first-order": {
        "id": "od-first-order",
        "path": "M145 190 L205 166 L222 376 L163 400 Z",
        "label": [
          14,
          48
        ],
        "fragment": "120 140 130 290"
      },
      "second-order": {
        "id": "od-second-order",
        "path": "M205 185 C364 149 562 70 796 102 L827 151 C613 112 403 195 211 234 Z",
        "label": [
          48,
          12
        ],
        "fragment": "180 50 675 215"
      },
      "reduction": {
        "id": "od-reduction",
        "path": "M212 248 C407 227 620 237 838 254 L833 305 C593 279 418 279 218 295 Z",
        "label": [
          50,
          45
        ],
        "fragment": "185 220 680 110"
      },
      "systems": {
        "id": "od-systems",
        "path": "M219 315 C396 346 588 437 803 430 L825 474 C587 492 370 395 224 363 Z",
        "label": [
          46,
          85
        ],
        "fragment": "190 285 665 230"
      },
      "conditions": {
        "id": "od-conditions",
        "path": "M803 206 L861 224 L874 367 L818 391 Z",
        "label": [
          88,
          61
        ],
        "fragment": "775 180 125 240"
      }
    }
  }
};

export function AtlasConstruction({discipline,color,selected,hovered,fragment,onSelect,onHover}: {
 discipline:string;color:string;selected?:string;hovered?:string;fragment?:string;
 onSelect?:(id:string)=>void;onHover?:(id?:string)=>void;
}) {
 const geometry=atlasGeometry[discipline];
 const regions=Object.entries(geometry.regions).filter(([id])=>!fragment||id===fragment);
 return <svg className="atlas-construction" viewBox={fragment?geometry.regions[fragment].fragment:'0 0 1000 560'} aria-hidden="true" style={{'--construction-color':color} as CSSProperties}>
  {!fragment&&geometry.supports.map((d,i)=><path key={i} className="construction-support" d={d}/>)}
  {regions.map(([id,region])=><g key={id} data-region={region.id} className={'construction-region'+(selected===id?' selected':'')+(hovered===id?' hovered':'')}>
   <path className="construction-underedge" d={region.path} fillRule="evenodd" transform="translate(0 5)"/>
   <path className="construction-face" d={region.path} fillRule="evenodd"/><path className="construction-wash" d={region.path} fillRule="evenodd"/>
   <path className="construction-inlay" d={region.path} fillRule="evenodd" pathLength="100"/>
   {onSelect&&<path className="construction-hit" d={region.path} fillRule="evenodd" onPointerEnter={()=>onHover?.(id)} onPointerLeave={()=>onHover?.()} onClick={()=>onSelect(id)}/>}
  </g>)}
 </svg>;
}
