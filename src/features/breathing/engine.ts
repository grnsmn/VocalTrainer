import type { Bullet, Exercise } from './types';

export type Phase = 'in' | 'out' | 'hold';

/** Phase from the step text: "Inspir…" expands, "Espir…" contracts, anything else holds. */
export function phaseOf(definition: string): Phase {
	const t = definition.trim().toLowerCase();
	if (t.startsWith('inspir')) return 'in';
	if (t.startsWith('espir')) return 'out';
	if (t.startsWith('inhale')) return 'in';
	if (t.startsWith('exhale')) return 'out';
	return 'hold';
}

export const phaseLabel: Record<Phase, string> = {
	in: 'training.phaseIn',
	out: 'training.phaseOut',
	hold: 'training.phaseHold',
};

export type Position = { cycle: number; step: number; beat: number };

export const START: Position = { cycle: 0, step: 0, beat: 0 };

export function currentBullet(exercise: Exercise, pos: Position): Bullet | undefined {
	return exercise.cycles[pos.cycle]?.bullets[pos.step];
}

/**
 * Advances by one beat. Returns null when the exercise is over.
 * `stepChanged` tells whether this beat moved to the next step.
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

/** Jumps to the next step (also used by exercises without a metronome). */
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

/** Breath orb scale after the current step (a hold keeps the previous one). */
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
