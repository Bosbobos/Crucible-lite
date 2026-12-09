const paths = {
  theory: 'M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15',
  practice: 'm4 16-1 5 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16Zm11-11 5 5M4 16l4 4',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  download: 'M12 3v12m-5-5 5 5 5-5M3 20h18',
  bookmark: 'M5 3h14v18l-7-5-7 5V3Z',
  task: 'M12 3l8 9-8 9-8-9 8-9Z',
};

export function ToolbarIcon({name}: {name: keyof typeof paths}) {
  return <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
