import type { Lang } from '../i18n/ui';
import type { LessonVideos } from '../learn/videos';

export const PART_INTRO_IDS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] as const;
export type IntroPartId = (typeof PART_INTRO_IDS)[number];

export const hasPartIntro = (part: string): part is IntroPartId =>
  (PART_INTRO_IDS as readonly string[]).includes(part);

export type Bi = { en: string; ar: string };
export const bi = (v: Bi, lang: Lang) => v[lang];

export type IntroSplitMode =
  | 'hard-soft'
  | 'scale-gap'
  | 'overfit'
  | 'linear-curve'
  | 'support-lift'
  | 'explore-exploit'
  | 'bow-sentiment'
  | 'shallow-deep'
  | 'pca-angle'
  | 'split-kfold';

export interface IntroSectionSpec {
  id: string;
  label: Bi;
}

export interface IntroWhyCard {
  id: string;
  icon: string;
  title: Bi;
  desc: Bi;
  tag: Bi;
}

export interface IntroHookStage {
  id: 'labeled' | 'stripped' | 'grouped';
  badge: Bi;
  title: Bi;
  caption: Bi;
}

export interface IntroTrunkSpec {
  id: string;
  title: Bi;
  sub: Bi;
  count: string;
  accent?: 'highlight';
}

export interface IntroSplitSpec {
  heading: Bi;
  sub: Bi;
  sliderLabel: Bi;
  sliderMin: number;
  sliderMax: number;
  sliderDefault: number;
  leftCount: string;
  leftTitle: Bi;
  leftSub: Bi;
  rightCount: string;
  rightTitle: Bi;
  rightSub: Bi;
  mode: IntroSplitMode;
  meterA: Bi;
  meterB: Bi;
  leftMeterA?: Bi;
  leftMeterB?: Bi;
  rightMeterA?: Bi;
  rightMeterB?: Bi;
}

export interface IntroMethodNode {
  id: string;
  trunk: string;
  methodName: Bi;
  nodeRole?: Bi;
  tagline: Bi;
  lessonKey: string;
  shapeTag: Bi;
  assignTag: Bi;
  speedTag: Bi;
  chooseWhen: Bi;
  col3: Bi;
  col4: Bi;
  col5: Bi;
  otherAlgos: string[];
}

export interface IntroMatchCard {
  id: string;
  visual: string;
  prompt: Bi;
  options: string[];
  correct: number;
  why: Bi;
}

export interface IntroDetailCard {
  id: string;
  badge: Bi;
  title: Bi;
  body: Bi;
  formula?: string;
}

export interface PartIntroData {
  part: IntroPartId;
  kicker: Bi;
  title: Bi;
  lede: Bi;
  sections: IntroSectionSpec[];
  whyHeading: Bi;
  whySub: Bi;
  whyRule: Bi;
  whyCards: IntroWhyCard[];
  hookHeading: Bi;
  hookSub: Bi;
  hookStages: IntroHookStage[];
  split: IntroSplitSpec;
  treeHeading: Bi;
  treeSub: Bi;
  treeRoot: Bi;
  trunks: IntroTrunkSpec[];
  tableCols: { col3: Bi; col4: Bi; col5: Bi };
  tableHeading?: Bi;
  methods: IntroMethodNode[];
  matchHeading: Bi;
  matchSub: Bi;
  matchCards: IntroMatchCard[];
  detailedHeading: Bi;
  detailedSub: Bi;
  detailedCards: IntroDetailCard[];
  videoHeading: Bi;
  videoSub: Bi;
  videos: LessonVideos;
  startFirstLabel: Bi;
  firstLessonKey: string;
}
