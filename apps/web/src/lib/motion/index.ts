// Система движения «Тление»: см. docs/crucible/design/PRINCIPLES.md, «Движение».
export * from './engine';
export {decideLevel, type MotionLevel, type FullPolicy} from './levels';
export {
  todayScene, deskScene, libraryScene, treatiseScene, sheetScene, contestScene, contestRunScene, reviewScene, sideQuestsScene, bankScene, notesScene, settingsScene,
  atlasTopicBeacon, type Scene, type SheetSpec,
} from './scenes';
export {useScreenMotion, useMotionInteractions, replayScreenMotion, useScreenHasMotion, useVisit} from './useScreenMotion';
export {screenTransition, afterScreenUpdate, afterSwap, screenSwapping} from './transition';
export {startBlueprint, abortBlueprint, blueprintActive, dismissBootSplash, BOOT_PROBES, bootProbe, setBootProbe, subscribeBootProbe, type BootProbe} from './boot';
export {expectVerdict, useVerdictMotion, summaryReveal, levelUpReveal, hintReveal, useAwaitSpark, useTodayMarks, equipGlow} from './events';
