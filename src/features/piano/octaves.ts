import { Note } from 'tonal';

import { RANGE, START_OCTAVES, type StartOctave } from './keys';
import type { Score } from './types';

/** Whether every note is on the keyboard. */
export function scoreFits({ notes }: Score): boolean {
	const low = Note.midi(RANGE.start) ?? Number.POSITIVE_INFINITY;
	const high = Note.midi(RANGE.end) ?? Number.NEGATIVE_INFINITY;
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
