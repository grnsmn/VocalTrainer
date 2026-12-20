import { colors } from '@/theme/colors';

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
			? { text: 'Tempi 1–2: riempi la pancia. Tempi 3–4: allarga il petto, spalle ferme.', parts: half('Pancia', 'Petto') }
			: { text: 'Tempi 1–2: svuota la pancia. Tempi 3–4: svuota il petto.', parts: half('Pancia', 'Petto') };
	}
	if (t.includes("'s'") || /\bcon s\b/.test(t) || t.includes('s forte')) {
		return { text: "Denti vicini, lingua dietro i denti: soffia una S forte e uniforme fino all'ultimo tempo. La pancia rientra piano, la gola resta morbida." };
	}
	// Generic hints only for plain steps: richer step texts already say how
	if (t === 'apnea') return { text: "Trattieni l'aria senza chiudere la gola: spalle e collo morbidi." };
	if (t.includes('contraendo addome')) return { text: "Spingi fuori l'aria portando l'ombelico verso la schiena." };
	if (t.includes('rilassando addome')) return { text: "Lascia andare la pancia: l'aria entra da sola, senza sforzo." };
	if (t.includes('alzando')) return { text: "Braccia su di lato mentre inspiri: arrivano in alto sull'ultimo tempo." };
	if (t.includes('abbassando')) return { text: "Braccia giù lentamente, a tempo con l'aria che esce." };
	if (t.includes('braccia in alto')) return { text: 'Braccia in alto, spalle lontane dalle orecchie.' };
	if (/^inspira(re)?( lentamente)?$/.test(t)) return { text: 'Dal naso, lento, senza alzare le spalle.' };
	if (/^espira(re)?$/.test(t)) return { text: 'Dalla bocca, lenta e continua, fino in fondo.' };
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
