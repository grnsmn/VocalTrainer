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

export const START_OCTAVES = [2, 3, 4] as const;
export type StartOctave = (typeof START_OCTAVES)[number];
