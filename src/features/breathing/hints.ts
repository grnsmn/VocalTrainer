import { colors } from '@/theme/colors';

import type { Phase } from './engine';

/** Phase colors: inhale light blue, exhale deeper blue, hold peach. */
export const phaseColor: Record<Phase, string> = {
	in: colors.primary,
	out: colors.exhale,
	hold: colors.peach,
};

/** The same phases, lit up: fill of the step in progress. */
export const phaseColorVivid: Record<Phase, string> = {
	in: colors.primaryVivid,
	out: colors.exhaleVivid,
	hold: colors.peachVivid,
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
