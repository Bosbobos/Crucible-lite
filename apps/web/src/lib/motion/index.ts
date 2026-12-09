// Система движения «Тление»: см. docs/crucible/design/PRINCIPLES.md, «Движение».
export * from './engine';
export {decideLevel, type MotionLevel, type FullPolicy} from './levels';
export {todayScene, deskScene, libraryScene, type Scene} from './scenes';
export {useScreenMotion, useMotionInteractions, replayScreenMotion, useScreenHasMotion} from './useScreenMotion';
export {screenTransition, afterScreenUpdate, afterSwap, screenSwapping} from './transition';
