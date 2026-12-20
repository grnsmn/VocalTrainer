/** Note names with sharps, as the keyboard labels and reports them. */
const NAMES = [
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
const LETTER_STEPS: Record<string, number> = {
	C: 0,
	D: 2,
	E: 4,
	F: 5,
	G: 7,
	A: 9,
	B: 11,
};

/** MIDI number of a note name such as "C4", "F#2" or "Bb3"; null if it is not one. */
export function noteToMidi(note: string): number | null {
	const match = /^([A-Ga-g])([#b]*)(-?\d)$/.exec(note.trim());
	if (!match) return null;
	const [, letter, accidentals, octave] = match;
	const step = LETTER_STEPS[letter.toUpperCase()];
	const shift = [...accidentals].reduce(
		(sum, a) => sum + (a === '#' ? 1 : -1),
		0,
	);
	return (Number(octave) + 1) * 12 + step + shift;
}

/** Note name with sharps, e.g. 61 → "C#4". */
export function midiToNote(midi: number): string {
	const octave = Math.floor(midi / 12) - 1;
	return `${NAMES[((midi % 12) + 12) % 12]}${octave}`;
}

export function isBlackKey(midi: number): boolean {
	return NAMES[((midi % 12) + 12) % 12].includes('#');
}

/** Frequency in hertz, with A4 = 440 Hz. */
export function midiToFrequency(midi: number): number {
	return 440 * 2 ** ((midi - 69) / 12);
}
