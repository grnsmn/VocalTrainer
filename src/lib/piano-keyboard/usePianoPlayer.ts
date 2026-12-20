import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioContext } from 'react-native-audio-api';

import { noteToMidi } from './notes';
import { createPianoSynth, type PianoSynth, type Voice } from './synth';

// The audio library has native code and is missing in Expo Go, where importing
// it throws: load it only if present. Without it the keyboard still works, silent.
let audioApi: typeof import('react-native-audio-api') | null = null;
try {
	// eslint-disable-next-line @typescript-eslint/no-require-imports -- intentional conditional import
	audioApi = require('react-native-audio-api');
} catch {
	audioApi = null;
}
export const pianoHasSound = audioApi != null;

/** Margin before the first note of a sequence, so it is not scheduled late */
const LEAD_IN_S = 0.1;
/** How often the screen checks which note is sounding (display only, not timing) */
const DISPLAY_TICK_MS = 25;
/** A tapped key rings this long */
const TAP_DURATION_S = 1.2;
/** Part of each step a sequence note is held */
const NOTE_LENGTH = 0.85;

type Scheduled = { readonly time: number; readonly voice: Voice };

/**
 * Plays single notes and timed sequences. Notes are scheduled on the audio clock;
 * the active note shown on screen follows the same clock.
 */
export function usePianoPlayer() {
	const ctxRef = useRef<AudioContext | null>(null);
	const synthRef = useRef<PianoSynth | null>(null);
	const scheduled = useRef<Scheduled[]>([]);
	const timer = useRef<ReturnType<typeof setInterval> | null>(null);
	const [playing, setPlaying] = useState(false);
	/** Index of the sounding note of the sequence, -1 when none */
	const [activeIndex, setActiveIndex] = useState(-1);

	// The context is created on the first press: browsers only allow audio after a gesture.
	const ensureSynth = useCallback((): {
		ctx: AudioContext;
		synth: PianoSynth;
	} | null => {
		if (!audioApi) return null;
		if (!ctxRef.current || !synthRef.current) {
			ctxRef.current = new audioApi.AudioContext();
			synthRef.current = createPianoSynth(ctxRef.current);
		}
		return { ctx: ctxRef.current, synth: synthRef.current };
	}, []);

	const clearTimer = () => {
		if (timer.current) clearInterval(timer.current);
		timer.current = null;
	};

	const stop = useCallback(() => {
		clearTimer();
		const synth = synthRef.current;
		if (synth) for (const s of scheduled.current) synth.cut(s.voice);
		scheduled.current = [];
		setPlaying(false);
		setActiveIndex(-1);
	}, []);

	const playNote = useCallback(
		(note: string) => {
			const midi = noteToMidi(note);
			const audio = ensureSynth();
			if (midi == null || !audio) return;
			audio.synth.play(midi, audio.ctx.currentTime, TAP_DURATION_S);
		},
		[ensureSynth],
	);

	/** Plays the notes one per step (`stepSeconds`), starting right away. */
	const playSequence = useCallback(
		(notes: readonly string[], stepSeconds: number) => {
			stop();
			const audio = ensureSynth();
			const midis = notes.map(noteToMidi);
			if (!audio || midis.length === 0 || midis.some(m => m == null))
				return;
			const start = audio.ctx.currentTime + LEAD_IN_S;
			scheduled.current = midis.map((midi, i) => {
				const time = start + i * stepSeconds;
				return {
					time,
					voice: audio.synth.play(
						midi as number,
						time,
						stepSeconds * NOTE_LENGTH,
					),
				};
			});
			const end = start + notes.length * stepSeconds;
			setPlaying(true);
			timer.current = setInterval(() => {
				const now = audio.ctx.currentTime;
				if (now >= end) {
					clearTimer();
					scheduled.current = [];
					setPlaying(false);
					setActiveIndex(-1);
					return;
				}
				setActiveIndex(
					Math.max(-1, Math.floor((now - start) / stepSeconds)),
				);
			}, DISPLAY_TICK_MS);
		},
		[ensureSynth, stop],
	);

	useEffect(
		() => () => {
			clearTimer();
			void ctxRef.current?.close();
		},
		[],
	);

	return {
		available: pianoHasSound,
		playing,
		activeIndex,
		playNote,
		playSequence,
		stop,
	};
}
