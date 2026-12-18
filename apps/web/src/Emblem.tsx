export function Emblem({name='star'}:{name?:string}) {
 const paths:Record<string,string>={today:'M4 5h16v15H4z M8 3v4m8-4v4M4 10h16m-12 4h3m-3 3h6',
 life:'M12 20V11 M12 11C12 6.5 16 4 20 4c0 4.5-2.5 8.5-8 9 M12 14C12 10 8.5 8 4 8c0 4 2.5 7 8 7',
 practice:'M5 4h10l4 4v12H5z M14 4v5h5M8 13h8m-8 4h6',library:'M3 5c4-2 6-1 9 1 3-2 5-3 9-1v14c-4-2-6-1-9 1-3-2-5-3-9-1z M12 6v14',
 questions:'M4 4h16v13H9l-5 4z M8 8h8m-8 4h5',errors:'M12 3l9 4v6c0 5-3.8 8.3-9 9-5.2-.7-9-4-9-9V7l9-4z M12 8v5 M12 16h.01',character:'M8 5l4-3 4 3-1 5-3 2-3-2z M7 13l5 2 5-2 3 7H4z',
 path:'M5 20V9l7-6 7 6v11M9 20v-6h6v6M3 9h18',collection:'M3 6h18M3 13h18M3 20h18M6 3v3m6-3v3m6-3v3M6 10v3m6-3v3m6-3v3',
 sidequests:'M5 20V10a7 7 0 0 1 14 0v10M3 20h18M12 7v4m-2-2h4',
 notes:'M5 19l2-6 9-9 3 3-9 9z M14 6l3 3 M4 21h16',
 contest:'M6 4h12v16H6z M9 9h6m-6 4h4m-4 4h6 M4 7h2m12 0h2',
 settings:'M4 7h9m4 0h3M4 17h3m4 0h9M15 5v4M9 15v4',
 motion:'M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z',
 more:'M4.5 12l1.75-1.75L8 12l-1.75 1.75z M10.25 12L12 10.25 13.75 12 12 13.75z M16 12l1.75-1.75L19.5 12l-1.75 1.75z',
 search:'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z M15.3 15.3L20 20',
 history:'M4.5 12a7.5 7.5 0 1 0 2.2-5.3 M4.5 4.5v3.7h3.7 M12 8v4.2l2.8 1.8',
 star:'M12 2l2 6 5-3-3 5 6 2-6 2 3 5-5-3-2 6-2-6-5 3 3-5-6-2 6-2-3-5 5 3z'};
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={paths[name]||paths.star}/></svg>;
}
