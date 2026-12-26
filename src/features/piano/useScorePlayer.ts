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

import { countInBeats, lapBeats, momentAt, noteStarts } from './timing';
import type { Score } from './types';

/** Margin before the chord, so it is not scheduled late */
const LEAD_IN_S = 0.1;
/** For the display only, not for timing */
const DISPLAY_TICK_MS = 25;
/** Held part of a note, so that repeated ones stay apart */
const NOTE_LENGTH = 0.9;
const CHORD_VELOCITY = 0.6;
const CHORD_PREVIEW_S = 2;

// Missing in Expo Go, where importing it throws: the screen then works, silent.
let audioApi: typeof import('react-native-audio-api') | null = null;
try {
	// eslint-disable-next-line @typescript-eslint/no-require-imports -- intentional conditional import
	audioApi = require('react-native-audio-api');
} catch {
	audioApi = null;
}

/** Hides whether the recordings or the synth play. */
function createPiano(ctx: AudioContext, samples: PianoSamples | null) {
	const sampler = samples ? createPianoSampler(ctx, samples) : null;
	const synth = sampler ? null : createPianoSynth(ctx);
	return {
		ctx,
		samples,
		/** Returns how to end the note: like a key let go, or at once. */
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

type Lap = { index: number; score: Score; startTime: number; sounds: Sound[] };

function scheduleLap(
	piano: Piano,
	{ index, score, startTime }: Omit<Lap, 'sounds'>,
	beatS: number,
): Lap {
	const countIn = countInBeats(score);
	const notesTime = startTime + countIn * beatS;
	const starts = noteStarts(score.notes);
	const sounds = [
		...score.chord.map(note =>
			piano.play(note, startTime, countIn * beatS * NOTE_LENGTH, CHORD_VELOCITY),
		),
		...score.notes.map(([pitch, beats], i) =>
			piano.play(
				pitch,
				notesTime + starts[i] * beatS,
				beats * beatS * NOTE_LENGTH,
			),
		),
	].filter(sound => sound != null);
	return { index, score, startTime, sounds };
}

const IDLE = {
	running: false,
	/** Played to the end, not stopped */
	completed: false,
	lap: 0,
	countIn: 0,
	activeIndex: -1,
};

/**
 * Plays laps one after the other, each after its chord and count-in, and the keys
 * the user presses. Sound is scheduled on the audio clock and the screen follows it.
 */
export function useScorePlayer() {
	const piano = useRef<Piano | null>(null);
	const samples = useRef<PianoSamples | null>(null);
	/** The lap that sounds and the next one, scheduled ahead */
	const laps = useRef<Lap[]>([]);
	const held = useRef(new Map<string, Sound>());
	const timer = useRef<ReturnType<typeof setInterval> | null>(null);
	const [state, setState] = useState(IDLE);

	useEffect(() => {
		if (!audioApi) return;
		const { decodeAudioData } = audioApi;
		let current = true;
		// Decoding on the web creates an audio context, which needs this fix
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

	// Browsers only allow audio after a gesture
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
		laps.current.flatMap(lap => lap.sounds).forEach(sound => sound.cut());
		laps.current = [];
		setState(IDLE);
	}, []);

	useEffect(
		() => () => {
			clearTimer();
			const ctx = piano.current?.ctx;
			piano.current = null;
			laps.current = [];
			ctx?.close().catch(() => {});
		},
		[],
	);

	const start = useCallback(
		(lapAt: (index: number) => Score | undefined, bpm: number) => {
			stop();
			const p = readyPiano();
			const first = lapAt(0);
			if (!p || !first) return;
			const beatS = 60 / bpm;
			const startTime = p.ctx.currentTime + LEAD_IN_S;
			laps.current = [
				scheduleLap(p, { index: 0, score: first, startTime }, beatS),
			];

			const scheduleNext = (last: Lap) => {
				const index = last.index + 1;
				const score = lapAt(index);
				if (!score) return;
				const startTime = last.startTime + lapBeats(last.score) * beatS;
				laps.current.push(scheduleLap(p, { index, score, startTime }, beatS));
			};

			const show = () => {
				const heard = p.ctx.currentTime - (p.ctx.outputLatency || 0);
				const [playing, next] = laps.current;
				if (next && heard >= next.startTime) laps.current.shift();
				else if (!next) scheduleNext(playing);

				const [lap] = laps.current;
				const moment = momentAt(
					(heard - lap.startTime) / beatS,
					countInBeats(lap.score),
					lap.score.notes,
				);
				if (moment.phase === 'done') {
					clearTimer();
					laps.current = [];
					setState({ ...IDLE, completed: true });
					return;
				}
				const countIn = moment.phase === 'countIn' ? moment.beatsLeft : 0;
				const activeIndex = moment.phase === 'notes' ? moment.index : -1;
				// Same object while nothing changes: no re-render
				setState(last =>
					last.running &&
					last.lap === lap.index &&
					last.countIn === countIn &&
					last.activeIndex === activeIndex
						? last
						: { ...IDLE, running: true, lap: lap.index, countIn, activeIndex },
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
