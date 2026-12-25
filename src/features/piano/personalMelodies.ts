import { MELODIES } from './melodies';
import { parseMelodies } from './parseMelodies';
import type { Melody } from './types';

function readLocalFile(): unknown {
	// The require must stay inside this `if`: only then does Metro drop the file
	// from release builds (an early return is not enough).
	if (__DEV__) {
		try {
			return require('./personalMelodies.local.json');
		} catch {
			return []; // no file on this computer
		}
	}
	return [];
}

/**
 * Melodies for personal use, e.g. copied from a book under copyright, from
 * `personalMelodies.local.json` in this folder. Git ignores the file and
 * release builds leave it out, so they never get published with the app.
 */
function loadPersonalMelodies(): Melody[] {
	const { melodies, invalid } = parseMelodies(readLocalFile());
	if (invalid.length > 0)
		console.warn(`Personal melodies left out as invalid: ${invalid.join(', ')}`);
	return melodies;
}

/** Every melody to sing: the personal ones first, then the app's. */
export const ALL_MELODIES: readonly Melody[] = [
	...loadPersonalMelodies(),
	...MELODIES,
];
