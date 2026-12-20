import { isBlackKey, midiToNote } from './notes';

export type PianoKey = {
	readonly midi: number;
	readonly note: string;
	readonly black: boolean;
	/** Left edge in points, from the start of the keyboard */
	readonly left: number;
	readonly width: number;
};

export type KeyboardLayout = {
	readonly keys: readonly PianoKey[];
	readonly width: number;
};

/** Black keys are narrower than white ones, as on a real piano. */
const BLACK_RATIO = 0.6;

/**
 * Positions every key between two MIDI notes (inclusive). Black keys sit on the
 * line between their two white neighbours; a range that starts or ends on a
 * black key is widened to the nearest white key.
 */
export function layoutKeyboard(
	startMidi: number,
	endMidi: number,
	whiteWidth: number,
): KeyboardLayout {
	const first = isBlackKey(startMidi) ? startMidi - 1 : startMidi;
	const last = isBlackKey(endMidi) ? endMidi + 1 : endMidi;
	const blackWidth = whiteWidth * BLACK_RATIO;
	const keys: PianoKey[] = [];
	let whiteCount = 0;
	for (let midi = first; midi <= last; midi += 1) {
		const black = isBlackKey(midi);
		keys.push({
			midi,
			note: midiToNote(midi),
			black,
			left: black
				? whiteCount * whiteWidth - blackWidth / 2
				: whiteCount * whiteWidth,
			width: black ? blackWidth : whiteWidth,
		});
		if (!black) whiteCount += 1;
	}
	return { keys, width: whiteCount * whiteWidth };
}
