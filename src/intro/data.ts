export * from './types';
import { hasPartIntro, type IntroPartId, type PartIntroData, bi } from './types';
import type { Lang } from '../i18n/ui';
import { INTRO_P1_3 } from './parts/p1-3';
import { INTRO_P4 } from './parts/p4';
import { INTRO_P5_7 } from './parts/p5-7';
import { INTRO_P8_10 } from './parts/p8-10';

export const PART_INTROS: Record<IntroPartId, PartIntroData> = {
  ...INTRO_P1_3,
  '4': INTRO_P4,
  ...INTRO_P5_7,
  ...INTRO_P8_10,
};

export function introSections(part: string, lang: Lang): Array<{ id: string; label: string }> {
  if (!hasPartIntro(part)) return [];
  return PART_INTROS[part].sections.map(s => ({ id: s.id, label: bi(s.label, lang) }));
}
