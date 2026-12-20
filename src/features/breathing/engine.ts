import type { Bullet, Exercise } from './types';

export type Phase = 'in' | 'out' | 'hold';

/** Ricava la fase dal testo del passo: "Inspir…" espande, "Espir…" contrae, il resto trattiene. */
export function phaseOf(definition: string): Phase {
	const t = definition.trim().toLowerCase();
	if (t.startsWith('inspir')) return 'in';
	if (t.startsWith('espir')) return 'out';
	return 'hold';
}

export const phaseLabel: Record<Phase, string> = {
	in: 'Inspira',
	out: 'Espira',
	hold: 'Apnea',
};

export type Position = { cycle: number; step: number; beat: number };

export const START: Position = { cycle: 0, step: 0, beat: 0 };

export function currentBullet(exercise: Exercise, pos: Position): Bullet | undefined {
	return exercise.cycles[pos.cycle]?.bullets[pos.step];
}

/**
 * Avanza di un battito. Restituisce null quando l'esercizio è finito.
 * `stepChanged` dice se con questo battito si è passati al passo successivo.
 */
export function nextBeat(
	exercise: Exercise,
	pos: Position,
): { pos: Position; stepChanged: boolean } | null {
	const bullet = currentBullet(exercise, pos);
	if (!bullet) return null;
	const beat = pos.beat + 1;
	if (beat < Math.max(bullet.duration, 1)) {
		return { pos: { ...pos, beat }, stepChanged: false };
	}
	return nextStep(exercise, pos);
}

/** Salta al passo successivo (usato anche per gli esercizi senza metronomo). */
export function nextStep(
	exercise: Exercise,
	pos: Position,
): { pos: Position; stepChanged: boolean } | null {
	const bullets = exercise.cycles[pos.cycle]?.bullets ?? [];
	if (pos.step + 1 < bullets.length) {
		return { pos: { cycle: pos.cycle, step: pos.step + 1, beat: 0 }, stepChanged: true };
	}
	if (pos.cycle + 1 < exercise.cycles.length) {
		return { pos: { cycle: pos.cycle + 1, step: 0, beat: 0 }, stepChanged: true };
	}
	return null;
}

/** Scala del cerchio del respiro dopo il passo corrente (l'apnea mantiene l'ultima). */
export function orbScale(exercise: Exercise, pos: Position): number {
	const bullets = exercise.cycles[pos.cycle]?.bullets ?? [];
	let scale = 0.8;
	for (let i = 0; i <= pos.step && i < bullets.length; i++) {
		const p = phaseOf(bullets[i].definition);
		if (p === 'in') scale = 1;
		if (p === 'out') scale = 0.66;
	}
	return scale;
}

export function isUntimed(exercise: Exercise): boolean {
	return (
		!!exercise.skip_metronome ||
		exercise.cycles.every(c => c.bullets.every(b => b.duration === 0))
	);
}

export function countSteps(exercise: Exercise): number {
	return exercise.cycles[0]?.bullets.length ?? 0;
}

export function countBeats(exercise: Exercise): number {
	return exercise.cycles.reduce(
		(sum, c) => sum + c.bullets.reduce((s, b) => s + b.duration, 0),
		0,
	);
}
