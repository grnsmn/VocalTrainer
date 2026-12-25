import { Key, Note } from 'tonal';

import type { StartOctave } from './keys';
import type { Melody, Score, ScoreNote } from './types';

/** Octave the melodies below are written in */
const WRITTEN_OCTAVE = 4;

const TRIADS = {
	major: ['1P', '3M', '5P'],
	minor: ['1P', '3m', '5P'],
} as const;

const quarters = (...pitches: string[]): ScoreNote[] =>
	pitches.map(pitch => [pitch, 1]);

/** Original melodies, from easiest to hardest within each type. Each starts and ends on its tonic. */
export const MELODIES: readonly Melody[] = [
	{
		id: 'steps',
		typeId: 'major',
		tonic: 'C',
		mode: 'major',
		beatsPerMeasure: 4,
		notes: quarters('C4', 'D4', 'E4', 'E4', 'F4', 'E4', 'D4', 'C4'),
	},
	{
		id: 'neighbours',
		typeId: 'major',
		tonic: 'G',
		mode: 'major',
		beatsPerMeasure: 4,
		notes: quarters('G4', 'A4', 'B4', 'G4', 'F#4', 'G4', 'A4', 'G4'),
	},
	{
		id: 'thirds',
		typeId: 'minorThird',
		tonic: 'F',
		mode: 'major',
		beatsPerMeasure: 4,
		notes: quarters('F4', 'G4', 'A4', 'C5', 'Bb4', 'A4', 'G4', 'F4'),
	},
	{
		id: 'arpeggio',
		typeId: 'majorTriad',
		tonic: 'D',
		mode: 'major',
		beatsPerMeasure: 4,
		notes: quarters('D4', 'F#4', 'A4', 'F#4', 'G4', 'E4', 'C#4', 'D4'),
	},
	{
		id: 'minor',
		typeId: 'harmonicMinor',
		tonic: 'A',
		mode: 'minor',
		beatsPerMeasure: 4,
		notes: quarters('A4', 'B4', 'C5', 'B4', 'A4', 'E4', 'G#4', 'A4'),
	},
];

function shiftOctave(note: string, octaves: number): string {
	const { pc, oct } = Note.get(note);
	return oct == null ? note : `${pc}${oct + octaves}`;
}

/** The melody with its tonic in the given octave. */
export function placeMelody(melody: Melody, octave: StartOctave): Score {
	const { tonic, mode, beatsPerMeasure } = melody;
	const { alteration } =
		mode === 'major' ? Key.majorKey(tonic) : Key.minorKey(tonic);
	return {
		octave,
		fifths: alteration,
		chord: TRIADS[mode].map(i => Note.transpose(`${tonic}${octave}`, i)),
		beatsPerMeasure,
		notes: melody.notes.map(([pitch, beats]): ScoreNote => [
			shiftOctave(pitch, octave - WRITTEN_OCTAVE),
			beats,
		]),
	};
}
