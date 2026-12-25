import { Note } from 'tonal';

import type { CatalogType } from './catalog';
import { type Key, RANGE, START_OCTAVES, type StartOctave } from './keys';
import { placeMelody } from './melodies';
import { patternScore } from './patterns';
import type { Melody, Score } from './types';

/** Something to sing: the type's own pattern, or a melody that uses it. */
export type Exercise =
	| { readonly kind: 'pattern'; readonly id: 'pattern' }
	| { readonly kind: 'melody'; readonly id: string; readonly melody: Melody };

/** The type's exercises in the order to practise them: the pattern, then the melodies. */
export function exercisesOf(
	{ id }: CatalogType,
	melodies: readonly Melody[],
): Exercise[] {
	return [
		{ kind: 'pattern', id: 'pattern' },
		...melodies.filter(melody => melody.typeId === id).map(
			(melody): Exercise => ({ kind: 'melody', id: melody.id, melody }),
		),
	];
}

/** The exercise as a score. Melodies stay in the key they are written in. */
export const exerciseScore = (
	type: CatalogType,
	exercise: Exercise,
	key: Key,
	octave: StartOctave,
): Score =>
	exercise.kind === 'melody'
		? placeMelody(exercise.melody, octave)
		: patternScore(type, key, octave);

/** Whether every note of the score is on the keyboard. */
export function scoreFits({ notes }: Score): boolean {
	const low = Note.midi(RANGE.start) ?? Number.POSITIVE_INFINITY;
	const high = Note.midi(RANGE.end) ?? Number.NEGATIVE_INFINITY;
	return notes.every(([pitch]) => {
		const midi = Note.midi(pitch);
		return midi != null && midi >= low && midi <= high;
	});
}

/** The octaves where the score fits the keyboard. */
export const fittingOctaves = (
	scoreAt: (octave: StartOctave) => Score,
): StartOctave[] => START_OCTAVES.filter(octave => scoreFits(scoreAt(octave)));

/** The wanted octave, or the nearest lower one that fits (else the first that does). */
export const nearestOctave = (
	fitting: readonly StartOctave[],
	wanted: StartOctave,
): StartOctave =>
	fitting.findLast(octave => octave <= wanted) ?? fitting[0] ?? wanted;
