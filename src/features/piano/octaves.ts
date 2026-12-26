import { Note } from 'tonal';

import { RANGE, START_OCTAVES, type StartOctave } from './keys';
import type { NoteRange, Score } from './types';

/** Whether every note is in the range: the keyboard's, unless given. */
export function scoreFits(
	{ notes }: Score,
	range: NoteRange = RANGE,
): boolean {
	const low = Note.midi(range.low) ?? Number.POSITIVE_INFINITY;
	const high = Note.midi(range.high) ?? Number.NEGATIVE_INFINITY;
	return notes.every(([pitch]) => {
		const midi = Note.midi(pitch);
		return midi != null && midi >= low && midi <= high;
	});
}

export const fittingOctaves = (
	scoreAt: (octave: StartOctave) => Score,
): StartOctave[] => START_OCTAVES.filter(octave => scoreFits(scoreAt(octave)));

/** The wanted octave, else the nearest lower one that fits, else the first. */
export const nearestOctave = (
	fitting: readonly StartOctave[],
	wanted: StartOctave,
): StartOctave =>
	fitting.findLast(octave => octave <= wanted) ?? fitting[0] ?? wanted;
