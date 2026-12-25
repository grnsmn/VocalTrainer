import type { ExerciseTypeId } from './catalog';
import type { StartOctave } from './keys';

/** Note lengths a melody can use, in quarter-note beats. */
export const NOTE_BEATS = [0.5, 1, 1.5, 2, 3, 4] as const;
export type NoteBeats = (typeof NOTE_BEATS)[number];

/** Pitch and length: ['C4', 1] is a quarter note. */
export type ScoreNote = readonly [pitch: string, beats: NoteBeats];

/** What the piano plays and the staff shows, one note at a time. */
export type Score = {
	/** Where the tonic is */
	readonly octave: StartOctave;
	/** Key signature: sharps if positive, flats if negative */
	readonly fifths: number;
	/** Sounds before the notes, to give the singer the pitch */
	readonly chord: readonly string[];
	/** Quarter notes in a measure: 2, 3 or 4 */
	readonly beatsPerMeasure: number;
	/** Spelled for the key ("Bb4", not "A#4") */
	readonly notes: readonly ScoreNote[];
};

/** A melody written with its tonic in octave 4, to be moved where the voice is. */
export type Melody = {
	readonly id: string;
	/** The exercise type it practises */
	readonly typeId: ExerciseTypeId;
	/** Shown as is; melodies without one are named in the translations */
	readonly title?: string;
	readonly tonic: string;
	readonly mode: 'major' | 'minor';
	readonly beatsPerMeasure: number;
	readonly notes: readonly ScoreNote[];
};
