import { colors } from '@/theme/colors';
import { i18n } from '@/i18n';

import type { Phase } from './engine';

export type StepHint = {
	/** How to perform the step, shown in the bubble under the orb */
	text: string;
	/** Optional focus word for each beat (e.g. "Pancia", "Petto") */
	parts?: string[];
};

/**
 * How-to text for a step, derived from its definition.
 * Firebase only stores the step text: these hints are drafts to be reviewed
 * by whoever teaches the exercises, and later can move to a per-step field.
 */
export function stepHint(definition: string, beats: number): StepHint | null {
	const t = definition.trim().toLowerCase();
	// Firebase spells it both "addome (2)" and "addome(2)": compare without spaces
	const tight = t.replace(/\s+/g, '');
	const half = (a: string, z: string) => Array.from({ length: beats }, (_, i) => (i < beats / 2 ? a : z));

	if (/addom\w*\(2\)poitorace\(2\)/.test(tight)) {
		return t.startsWith('inspir')
			? { text: i18n.t('training.hintBelly'), parts: half(i18n.t('training.phasePartBelly'), i18n.t('training.phasePartChest')) }
			: { text: i18n.t('training.hintBellyOut'), parts: half(i18n.t('training.phasePartBelly'), i18n.t('training.phasePartChest')) };
	}
	if (t.includes("'s'") || /\bcon s\b/.test(t) || t.includes('s forte')) {
		return { text: i18n.t('training.hintS') };
	}
	// Generic hints only for plain steps: richer step texts already say how
	if (t === 'apnea') return { text: i18n.t('training.hintHold') };
	if (t.includes('contraendo addome')) return { text: i18n.t('training.hintContract') };
	if (t.includes('rilassando addome')) return { text: i18n.t('training.hintRelax') };
	if (t.includes('alzando')) return { text: i18n.t('training.hintRaise') };
	if (t.includes('abbassando')) return { text: i18n.t('training.hintLower') };
	if (t.includes('braccia in alto')) return { text: i18n.t('training.hintArmsUp') };
	if (/^inspira(re)?( lentamente)?$/.test(t)) return { text: i18n.t('training.hintInhale') };
	if (/^espira(re)?$/.test(t)) return { text: i18n.t('training.hintExhale') };
	return null;
}

/** Phase colors: inhale light blue, exhale deeper blue, hold peach. */
export const phaseColor: Record<Phase, string> = {
	in: colors.primary,
	out: colors.exhale,
	hold: colors.peach,
};

/** Splits an exercise description into short items to tick before starting. */
export function prepItems(description: string | undefined): string[] {
	if (!description) return [];
	return description
		.replace(/([.;])\s+/g, '$1\n')
		.split('\n')
		.map(s => s.replace(/[;.]\s*$/, '').trim())
		.filter(Boolean)
		.map(s => s.charAt(0).toUpperCase() + s.slice(1));
}
