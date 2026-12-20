import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { midiToNote } from './notes';

/**
 * Letters of a computer keyboard laid out like a piano octave: the middle row
 * plays the white keys (A = C … K = the next C), the row above the black ones.
 */
const KEY_TO_STEP: Record<string, number> = {
	a: 0,
	w: 1,
	s: 2,
	e: 3,
	d: 4,
	f: 5,
	t: 6,
	g: 7,
	y: 8,
	h: 9,
	u: 10,
	j: 11,
	k: 12,
};
/** Z and X shift the octave down and up */
const OCTAVE_DOWN = 'z';
const OCTAVE_UP = 'x';

function isTyping(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	return (
		target.isContentEditable ||
		['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
	);
}

/**
 * On the web, plays the keyboard from the computer's keys. Notes outside
 * [minMidi, maxMidi] are ignored. Returns the MIDI notes held down right now.
 * Does nothing on iOS and Android.
 */
export function useComputerKeyboard({
	enabled,
	baseMidi,
	minMidi,
	maxMidi,
	onPress,
	onRelease,
}: {
	enabled: boolean;
	/** MIDI note played by the A key at the start */
	baseMidi: number;
	minMidi: number;
	maxMidi: number;
	onPress?: (note: string) => void;
	onRelease?: (note: string) => void;
}): ReadonlySet<number> {
	const [down, setDown] = useState<ReadonlySet<number>>(new Set());
	// Latest values without re-subscribing the listeners on every render
	const latest = useRef({ minMidi, maxMidi, onPress, onRelease });
	const base = useRef(baseMidi);
	useEffect(() => {
		latest.current = { minMidi, maxMidi, onPress, onRelease };
	}, [minMidi, maxMidi, onPress, onRelease]);
	useEffect(() => {
		base.current = baseMidi;
	}, [baseMidi]);

	useEffect(() => {
		if (!enabled || Platform.OS !== 'web' || typeof window === 'undefined')
			return;
		/** Note each physical key started, so its release matches after an octave shift */
		const started = new Map<string, number>();

		const onKeyDown = (event: KeyboardEvent) => {
			if (
				event.repeat ||
				event.metaKey ||
				event.ctrlKey ||
				event.altKey ||
				isTyping(event.target)
			)
				return;
			const key = event.key.toLowerCase();
			const { minMidi: min, maxMidi: max } = latest.current;
			if (key === OCTAVE_DOWN || key === OCTAVE_UP) {
				const next = base.current + (key === OCTAVE_UP ? 12 : -12);
				if (next + 12 >= min && next <= max) base.current = next;
				return;
			}
			const step = KEY_TO_STEP[key];
			if (step == null || started.has(key)) return;
			const midi = base.current + step;
			if (midi < min || midi > max) return;
			started.set(key, midi);
			setDown(prev => new Set(prev).add(midi));
			latest.current.onPress?.(midiToNote(midi));
		};
		const onKeyUp = (event: KeyboardEvent) => {
			const key = event.key.toLowerCase();
			const midi = started.get(key);
			if (midi == null) return;
			started.delete(key);
			setDown(prev => {
				const next = new Set(prev);
				next.delete(midi);
				return next;
			});
			latest.current.onRelease?.(midiToNote(midi));
		};
		// Losing focus would otherwise leave notes stuck down
		const onBlur = () => {
			for (const midi of started.values())
				latest.current.onRelease?.(midiToNote(midi));
			started.clear();
			setDown(new Set());
		};

		window.addEventListener('keydown', onKeyDown);
		window.addEventListener('keyup', onKeyUp);
		window.addEventListener('blur', onBlur);
		return () => {
			window.removeEventListener('keydown', onKeyDown);
			window.removeEventListener('keyup', onKeyUp);
			window.removeEventListener('blur', onBlur);
		};
	}, [enabled]);

	return down;
}
