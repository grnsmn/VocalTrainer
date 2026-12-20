import { Note, Scale } from 'tonal';

/** Keyboard range shown and played: the male guide tracks' range. */
export const RANGE = { start: 'C2', end: 'C5' } as const;

export const KEYS = [
	'C',
	'C#',
	'D',
	'D#',
	'E',
	'F',
	'F#',
	'G',
	'G#',
	'A',
	'A#',
	'B',
] as const;
export type Key = (typeof KEYS)[number];

export const SCALE_TYPES = [
	{ id: 'naturalMajor', tonal: 'major' },
	{ id: 'naturalMinor', tonal: 'minor' },
	{ id: 'majorPentatonic', tonal: 'pentatonic' },
	{ id: 'minorPentatonic', tonal: 'minor pentatonic' },
] as const;
export type ScaleTypeId = (typeof SCALE_TYPES)[number]['id'];

export const START_OCTAVES = [2, 3, 4] as const;
export type StartOctave = (typeof START_OCTAVES)[number];

/** Sharps only, as the keyboard names its keys: "Db3" becomes "C#3". */
function toSharp(note: string): string {
	const midi = Note.midi(note);
	return midi == null ? note : Note.fromMidiSharps(midi);
}

/**
 * The scale up one octave and back down, starting from the key in `startOctave`:
 * e.g. C major pentatonic from 2 → C2 D2 E2 G2 A2 C3 A2 G2 E2 D2 C2.
 * Notes past the keyboard's top are dropped, so the scale never asks for a key
 * that is not there (see scaleFits to offer only starts that fit). Empty for an
 * unknown scale.
 */
export function buildScaleSequence(
	key: Key,
	scaleType: ScaleTypeId,
	startOctave: StartOctave,
): string[] {
	const type = SCALE_TYPES.find(t => t.id === scaleType);
	if (!type) return [];
	const degrees = Scale.get(`${key} ${type.tonal}`).notes;
	if (degrees.length === 0) return [];

	const tonic = Note.midi(`${key}${startOctave}`);
	if (tonic == null) return [];
	const ascending: number[] = [];
	for (const degree of degrees) {
		// Each degree goes to the first octave above the previous note
		const previous = ascending.at(-1) ?? tonic - 1;
		let midi = Note.midi(`${degree}${startOctave}`);
		while (midi != null && midi <= previous) midi += 12;
		if (midi != null) ascending.push(midi);
	}
	ascending.push(tonic + 12);

	const top = Note.midi(RANGE.end) ?? Number.POSITIVE_INFINITY;
	const up = ascending.filter(m => m <= top);
	const down = up.slice(0, -1).reverse();
	return [...up, ...down].map(m => toSharp(Note.fromMidi(m)));
}

/** Whether the whole octave of the scale fits on the keyboard from this start. */
export function scaleFits(key: Key, startOctave: StartOctave): boolean {
	const tonic = Note.midi(`${key}${startOctave}`);
	const top = Note.midi(RANGE.end);
	return tonic != null && top != null && tonic + 12 <= top;
}
