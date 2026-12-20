import { Asset } from 'expo-asset';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioBuffer, AudioBufferSourceNode, AudioContext } from 'react-native-audio-api';

import { ensureWebAudioListener } from 'react-native-piano-keyboard';

import { currentBullet, nextBeat, type Position, START } from './engine';
import type { Exercise } from './types';

/**
 * Metronome driven by the audio clock.
 *
 * Playing each click from a setInterval drifted and dropped the first click
 * while the file was still loading. Here both clicks are decoded once, and
 * each beat is scheduled on the audio engine at its exact time, slightly
 * ahead (LOOKAHEAD), so the sound card keeps time. The screen follows the
 * same clock: a beat counts as heard once its time, minus output latency,
 * has passed.
 */

const LOOKAHEAD_S = 0.15; // how early clicks are scheduled
const TICK_MS = 25; // clock polling interval
const LEAD_IN_S = 0.1; // margin before the first click
/** Count-in beats played before the exercise starts, at its tempo. */
export const PRECOUNT = 4;

const CLICK = require('@/assets/sounds/click1-v2.mp3');
const CLICK_LAST = require('@/assets/sounds/click2-v2.mp3');

// The library has native code and is missing in Expo Go, where importing it
// throws. Load it only if present; without it the metronome still keeps time
// on screen with the system clock, but makes no sound.
let audioApi: typeof import('react-native-audio-api') | null = null;
try {
	// eslint-disable-next-line @typescript-eslint/no-require-imports -- intentional conditional import
	audioApi = require('react-native-audio-api');
} catch {
	audioApi = null;
}
export const metronomeHasSound = audioApi != null;

type Beat = {
	time: number;
	/** Count-in beat: the number to show (4, 3, 2, 1); not an exercise beat */
	count?: number;
	/** The exercise beat that sounds at this time (shown while it plays) */
	pos?: Position;
	/** The beat after it; null = this was the last one */
	next: Position | null;
	/** End marker, one beat after the last beat */
	end?: boolean;
	source?: AudioBufferSourceNode;
};

async function loadClick(ctx: AudioContext, mod: number): Promise<AudioBuffer> {
	const asset = Asset.fromModule(mod);
	await asset.downloadAsync();
	return ctx.decodeAudioData(asset.localUri ?? asset.uri);
}

const systemSeconds = () => performance.now() / 1000;

export function useMetronome({
	exercise,
	bpm,
	onStepChange,
	onFinish,
}: {
	exercise: Exercise | undefined;
	bpm: number;
	onStepChange?: () => void;
	onFinish: () => void;
}) {
	const [pos, setPos] = useState<Position>(START);
	const [playing, setPlaying] = useState(false);
	/** Count-in in progress: the number to show, or null */
	const [countIn, setCountIn] = useState<number | null>(null);

	const ctxRef = useRef<AudioContext | null>(null);
	const buffers = useRef<Promise<[AudioBuffer, AudioBuffer]> | null>(null);
	const queue = useRef<Beat[]>([]);
	const timer = useRef<ReturnType<typeof setInterval> | null>(null);
	const sched = useRef<{ pos: Position | null; time: number }>({ pos: START, time: 0 });
	/** Where playback resumes: the beat after the last one heard */
	const upcoming = useRef<Position>(START);
	const run = useRef(0); // invalidates runs superseded by a pause

	// Keep callbacks fresh without restarting the metronome.
	const handlers = useRef({ onStepChange, onFinish });
	useEffect(() => {
		handlers.current = { onStepChange, onFinish };
	});

	// Prepare the audio context and clicks as soon as the exercise opens.
	useEffect(() => {
		let ctx: AudioContext | null = null;
		try {
			if (audioApi) {
				ensureWebAudioListener();
				ctx = new audioApi.AudioContext();
			}
		} catch {
			ctx = null;
		}
		ctxRef.current = ctx;
		if (ctx) {
			buffers.current = Promise.all([loadClick(ctx, CLICK), loadClick(ctx, CLICK_LAST)]);
			buffers.current.catch(() => {});
		}
		return () => {
			// run is a counter, not a DOM node: it must be read at cleanup time.
			// eslint-disable-next-line react-hooks/exhaustive-deps
			run.current++;
			if (timer.current) clearInterval(timer.current);
			ctxRef.current = null;
			ctx?.close().catch(() => {});
		};
	}, []);

	const cancelScheduled = useCallback(() => {
		if (timer.current) clearInterval(timer.current);
		timer.current = null;
		for (const b of queue.current) {
			try {
				b.source?.stop();
			} catch {
				// already stopped
			}
		}
		queue.current = [];
	}, []);

	const pause = useCallback(() => {
		run.current++;
		cancelScheduled();
		setPlaying(false);
		setCountIn(null);
	}, [cancelScheduled]);

	const start = useCallback(
		async (from: Position, beatsPerMinute: number, precount = 0) => {
			if (!exercise) return;
			const ctx = ctxRef.current;
			const id = ++run.current;
			cancelScheduled();
			setPlaying(true);
			// Show the count-in right away, not after the first click
			setCountIn(precount > 0 ? precount : null);

			let clicks: [AudioBuffer, AudioBuffer] | null = null;
			if (ctx && buffers.current) {
				// resume() must run synchronously inside the user gesture (browser autoplay policy).
				const resumed = ctx.resume();
				try {
					clicks = await buffers.current;
					await resumed;
				} catch {
					clicks = null; // clicks failed to load: continue silently
				}
				if (id !== run.current) return;
			}
			const audio = ctx && clicks ? { ctx, click: clicks[0], clickLast: clicks[1] } : null;
			const now = () => (audio ? audio.ctx.currentTime : systemSeconds());
			const latency = () => (audio ? audio.ctx.outputLatency || 0 : 0);

			const spb = 60 / beatsPerMinute;
			// Count-in: PRECOUNT clicks at the exercise tempo, then the first beat lands right on time.
			const t0 = now() + LEAD_IN_S;
			for (let i = 0; i < precount; i++) {
				let source: AudioBufferSourceNode | undefined;
				if (audio) {
					source = audio.ctx.createBufferSource();
					source.buffer = audio.click;
					source.connect(audio.ctx.destination);
					source.start(t0 + i * spb);
				}
				queue.current.push({ time: t0 + i * spb, count: precount - i, next: null, source });
			}
			sched.current = { pos: from, time: t0 + precount * spb };

			const tick = () => {
				if (id !== run.current) return;
				// 1. schedule beats that fall within the lookahead window
				while (sched.current.pos && sched.current.time < now() + LOOKAHEAD_S) {
					const p = sched.current.pos;
					let source: AudioBufferSourceNode | undefined;
					if (audio) {
						const b = currentBullet(exercise, p);
						const last = b ? p.beat + 1 >= b.duration : false;
						source = audio.ctx.createBufferSource();
						source.buffer = last ? audio.clickLast : audio.click;
						source.connect(audio.ctx.destination);
						source.start(sched.current.time);
					}
					const res = nextBeat(exercise, p);
					queue.current.push({ time: sched.current.time, pos: p, next: res ? res.pos : null, source });
					if (!res) queue.current.push({ time: sched.current.time + spb, next: null, end: true });
					sched.current = { pos: res ? res.pos : null, time: sched.current.time + spb };
				}
				// 2. update the screen with beats already heard
				const heard = now() - latency();
				let latest: Beat | undefined;
				while (queue.current.length && queue.current[0].time <= heard) {
					const item = queue.current.shift()!;
					if (item.end) {
						pause();
						handlers.current.onFinish();
						return;
					}
					if (item.count !== undefined) {
						setCountIn(item.count);
						continue;
					}
					latest = item;
					// A new step starts on its first beat
					if (item.pos && item.pos.beat === 0) handlers.current.onStepChange?.();
				}
				if (!latest?.pos) return;
				setCountIn(null);
				// Show the beat that is sounding now; resume from the one after it
				setPos(latest.pos);
				upcoming.current = latest.next ?? latest.pos;
			};
			tick();
			timer.current = setInterval(tick, TICK_MS);
		},
		[exercise, cancelScheduled, pause],
	);

	const toggle = useCallback(() => {
		if (playing) pause();
		// Count-in only when starting from the beginning, not when resuming a paused exercise
		else start(upcoming.current, bpm, upcoming.current === START ? PRECOUNT : 0);
	}, [playing, pause, start, bpm]);

	// Exercise changed: reset to the start, paused. State is adjusted during
	// render (as React recommends); scheduled clicks are stopped in the effect.
	const [seenId, setSeenId] = useState(exercise?.id);
	if (exercise?.id !== seenId) {
		setSeenId(exercise?.id);
		setPos(START);
		setPlaying(false);
		setCountIn(null);
	}
	useEffect(() => {
		run.current++;
		cancelScheduled();
		upcoming.current = START;
	}, [exercise?.id, cancelScheduled]);

	/** Back to the very start; if it was playing, starts again with the count-in. */
	const restart = useCallback(() => {
		const wasPlaying = playing;
		pause();
		upcoming.current = START;
		setPos(START);
		if (wasPlaying) start(START, bpm, PRECOUNT);
	}, [playing, pause, start, bpm]);

	/** Manual move, for exercises without a tempo. */
	const moveTo = useCallback((p: Position) => {
		upcoming.current = p;
		setPos(p);
	}, []);

	// BPM changed while playing: restart from the current beat at the new tempo.
	const lastBpm = useRef(bpm);
	useEffect(() => {
		if (lastBpm.current === bpm) return;
		lastBpm.current = bpm;
		if (playing) start(upcoming.current, bpm);
	}, [bpm, playing, start]);

	return { pos, playing, countIn, toggle, restart, moveTo };
}
