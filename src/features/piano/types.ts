import type { StartOctave } from './keys';

/** In quarter notes. */
export const NOTE_BEATS = [0.5, 1, 1.5, 2, 3, 4] as const;
export type NoteBeats = (typeof NOTE_BEATS)[number];

/** ['C4', 1] is a quarter note. */
export type ScoreNote = readonly [pitch: string, beats: NoteBeats];

export type NoteRange = { readonly low: string; readonly high: string };

export type Score = {
	/** Where the tonic is */
	readonly octave: StartOctave;
	/** Key signature: sharps if positive, flats if negative */
	readonly fifths: number;
	/** Gives the singer the pitch before the notes */
	readonly chord: readonly string[];
	readonly beatsPerMeasure: number;
	/** Spelled for the key ("Bb4", not "A#4") */
	readonly notes: readonly ScoreNote[];
};
