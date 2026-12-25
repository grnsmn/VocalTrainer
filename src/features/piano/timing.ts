import type { Score, ScoreNote } from './types';

/** What sounds at a moment of the run: count-in, a note, or nothing more. */
export type Moment =
	| { phase: 'countIn'; beatsLeft: number }
	| { phase: 'notes'; index: number }
	| { phase: 'done' };

/** One measure of count-in, or two when the measure is only two beats. */
export const countInBeats = ({ beatsPerMeasure }: Pick<Score, 'beatsPerMeasure'>): number =>
	beatsPerMeasure > 2 ? beatsPerMeasure : beatsPerMeasure * 2;

/** Beat on which each note starts, from the first note of the melody. */
export function noteStarts(notes: readonly ScoreNote[]): number[] {
	const starts: number[] = [];
	let beat = 0;
	for (const [, beats] of notes) {
		starts.push(beat);
		beat += beats;
	}
	return starts;
}

/** The moment `beat` beats after the start (of the count-in, if there is one). */
export function momentAt(
	elapsedBeats: number,
	countIn: number,
	notes: readonly ScoreNote[],
): Moment {
	// Slightly negative until the first sound, which is scheduled ahead
	const beat = Math.max(0, elapsedBeats);
	if (beat < countIn)
		return { phase: 'countIn', beatsLeft: countIn - Math.floor(beat) };
	const starts = noteStarts(notes);
	const played = beat - countIn;
	const index = starts.findLastIndex(start => start <= played);
	const note = notes[index];
	return note && played < starts[index] + note[1]
		? { phase: 'notes', index }
		: { phase: 'done' };
}
