import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioContext } from 'react-native-audio-api';
import {
	createPianoSampler,
	createPianoSynth,
	ensureWebAudioListener,
	loadPianoSamples,
	noteToMidi,
	type PianoSamples,
} from 'react-native-piano-keyboard';
import { GRAND_PIANO } from 'react-native-piano-keyboard/grand-piano';

import { momentAt, noteStarts } from './timing';
import type { ScoreNote } from './types';

/** Margin before the chord, so it is not scheduled late */
const LEAD_IN_S = 0.1;
/** How often the screen checks what is sounding (display only, not timing) */
const DISPLAY_TICK_MS = 25;
/** Part of its length a note is held, so that repeated notes stay apart */
const NOTE_LENGTH = 0.9;
/** Softer than the score: three notes sound together */
const CHORD_VELOCITY = 0.6;
const CHORD_PREVIEW_S = 2;

// The library has native code and is missing in Expo Go, where importing it
// throws: load it only if present. Without it the screen works, silent.
let audioApi: typeof import('react-native-audio-api') | null = null;
try {
	// eslint-disable-next-line @typescript-eslint/no-require-imports -- intentional conditional import
	audioApi = require('react-native-audio-api');
} catch {
	audioApi = null;
}

/** A piano on one context, hiding whether recordings or the synth play. */
function createPiano(ctx: AudioContext, samples: PianoSamples | null) {
	const sampler = samples ? createPianoSampler(ctx, samples) : null;
	const synth = sampler ? null : createPianoSynth(ctx);
	return {
		ctx,
		samples,
		/** Plays a note and returns how to end it: like a key let go, or at once. */
		play(note: string, time: number, duration?: number, velocity?: number) {
			const midi = noteToMidi(note);
			if (midi == null) return null;
			if (sampler) {
				const voice = sampler.play(midi, time, duration, velocity);
				return {
					release: () => sampler.release(voice),
					cut: () => sampler.cut(voice),
				};
			}
			if (synth) {
				const voice = synth.play(midi, time, duration, velocity);
				return {
					release: () => synth.release(voice),
					cut: () => synth.cut(voice),
				};
			}
			return null;
		},
	};
}
type Piano = ReturnType<typeof createPiano>;
type Sound = NonNullable<ReturnType<Piano['play']>>;

const IDLE = { running: false, countIn: 0, activeIndex: -1 };

/**
 * Plays a score to sing along with. With a count-in, the chord of the key rings
 * through it and the notes start on the next beat. Everything is scheduled on
 * the audio clock, and the screen follows the same clock. Also plays the keys
 * the user presses.
 */
export function useScorePlayer() {
	const piano = useRef<Piano | null>(null);
	const samples = useRef<PianoSamples | null>(null);
	const scheduled = useRef<Sound[]>([]);
	const held = useRef(new Map<string, Sound>());
	const timer = useRef<ReturnType<typeof setInterval> | null>(null);
	const [state, setState] = useState(IDLE);

	useEffect(() => {
		if (!audioApi) return;
		const { decodeAudioData } = audioApi;
		let current = true;
		// Decoding on the web goes through an audio context, which needs the listener fix
		ensureWebAudioListener();
		loadPianoSamples(GRAND_PIANO, input => decodeAudioData(input)).then(
			loaded => {
				if (current) samples.current = loaded;
			},
			(error: unknown) =>
				console.warn('Piano recordings not loaded, the synth plays', error),
		);
		return () => {
			current = false;
		};
	}, []);

	// Created on the first sound: browsers only allow audio after a gesture.
	const readyPiano = useCallback((): Piano | null => {
		if (!audioApi) return null;
		ensureWebAudioListener();
		const ctx = piano.current?.ctx ?? new audioApi.AudioContext();
		if (!piano.current || piano.current.samples !== samples.current)
			piano.current = createPiano(ctx, samples.current);
		if (ctx.state === 'suspended') void ctx.resume();
		return piano.current;
	}, []);

	const clearTimer = () => {
		if (timer.current) clearInterval(timer.current);
		timer.current = null;
	};

	const stop = useCallback(() => {
		clearTimer();
		scheduled.current.forEach(sound => sound.cut());
		scheduled.current = [];
		setState(IDLE);
	}, []);

	useEffect(
		() => () => {
			clearTimer();
			// Forget the context, so a remount makes a new one
			const ctx = piano.current?.ctx;
			piano.current = null;
			scheduled.current = [];
			ctx?.close().catch(() => {});
		},
		[],
	);

	const start = useCallback(
		(
			notes: readonly ScoreNote[],
			{
				bpm,
				countInBeats = 0,
				chord = [],
			}: {
				bpm: number;
				countInBeats?: number;
				/** Sounds during the count-in */
				chord?: readonly string[];
			},
		) => {
			stop();
			const p = readyPiano();
			if (!p) return;
			const beatS = 60 / bpm;
			const startTime = p.ctx.currentTime + LEAD_IN_S;
			const notesTime = startTime + countInBeats * beatS;
			const starts = noteStarts(notes);
			scheduled.current = [
				...chord.map(note =>
					p.play(
						note,
						startTime,
						countInBeats * beatS * NOTE_LENGTH,
						CHORD_VELOCITY,
					),
				),
				...notes.map(([pitch, beats], i) =>
					p.play(
						pitch,
						notesTime + starts[i] * beatS,
						beats * beatS * NOTE_LENGTH,
					),
				),
			].filter(sound => sound != null);

			const show = () => {
				const heard = p.ctx.currentTime - (p.ctx.outputLatency || 0);
				const moment = momentAt(
					(heard - startTime) / beatS,
					countInBeats,
					notes,
				);
				if (moment.phase === 'done') {
					clearTimer();
					scheduled.current = [];
					setState(IDLE);
					return;
				}
				const countIn = moment.phase === 'countIn' ? moment.beatsLeft : 0;
				const activeIndex = moment.phase === 'notes' ? moment.index : -1;
				// Same state object while nothing changes, so the screen does not re-render
				setState(last =>
					last.running &&
					last.countIn === countIn &&
					last.activeIndex === activeIndex
						? last
						: { running: true, countIn, activeIndex },
				);
			};
			show();
			timer.current = setInterval(show, DISPLAY_TICK_MS);
		},
		[readyPiano, stop],
	);

	const previewChord = useCallback(
		(chord: readonly string[]) => {
			const p = readyPiano();
			chord.forEach(note =>
				p?.play(note, p.ctx.currentTime, CHORD_PREVIEW_S, CHORD_VELOCITY),
			);
		},
		[readyPiano],
	);

	const noteOn = useCallback(
		(note: string) => {
			const p = readyPiano();
			held.current.get(note)?.cut();
			const sound = p?.play(note, p.ctx.currentTime);
			if (sound) held.current.set(note, sound);
		},
		[readyPiano],
	);

	const noteOff = useCallback((note: string) => {
		held.current.get(note)?.release();
		held.current.delete(note);
	}, []);

	return {
		...state,
		available: audioApi != null,
		start,
		stop,
		previewChord,
		noteOn,
		noteOff,
	};
}
