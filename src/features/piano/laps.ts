import { Note } from 'tonal';

import type { ExerciseType } from './catalog';
import { KEYS, RANGE, START_OCTAVES } from './keys';
import { scoreFits } from './octaves';
import { patternScore } from './patterns';
import type { NoteRange, Score } from './types';

export const PRACTICE_MODES = ['once', 'repeat', 'climb'] as const;
export type PracticeMode = (typeof PRACTICE_MODES)[number];

/** From a baritone's low notes to a tenor's high ones */
export const DEFAULT_VOICE_RANGE: NoteRange = { low: 'A2', high: 'A4' };
const MIN_RANGE_SEMITONES = 12;

/** The pattern a semitone higher each time, on every tonic that fits the voice. */
export const climbScores = (type: ExerciseType, voice: NoteRange): Score[] =>
	START_OCTAVES.flatMap(octave =>
		KEYS.map(key => patternScore(type, key, octave)),
	).filter(score => scoreFits(score, voice));

/** What to play at each lap; undefined when the exercise is over. */
export const lapAt =
	(mode: PracticeMode, scores: readonly Score[]) =>
	(index: number): Score | undefined =>
		mode === 'repeat' ? scores[0] : scores[index];

/** Moves one end by semitones, or null past the keyboard or under an octave. */
export function moveRange(
	range: NoteRange,
	end: keyof NoteRange,
	semitones: number,
): NoteRange | null {
	const midi = (note: string) => Note.midi(note) ?? Number.NaN;
	const moved = {
		...range,
		[end]: Note.fromMidiSharps(midi(range[end]) + semitones),
	};
	const fits =
		midi(moved.low) >= midi(RANGE.low) &&
		midi(moved.high) <= midi(RANGE.high) &&
		midi(moved.high) - midi(moved.low) >= MIN_RANGE_SEMITONES;
	return fits ? moved : null;
}
