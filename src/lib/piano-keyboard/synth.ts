import type {
	AudioContext,
	GainNode,
	OscillatorNode,
	PeriodicWave,
} from 'react-native-audio-api';

import { midiToFrequency } from './notes';

/** A sounding note, kept so that it can be cut short. */
export type Voice = {
	readonly oscillator: OscillatorNode;
	readonly gain: GainNode;
};

const ATTACK_S = 0.008;
/** Level the note decays towards while held, as a fraction of its peak */
const SUSTAIN = 0.35;
const DECAY_TIME_CONSTANT_S = 0.25;
const RELEASE_TIME_CONSTANT_S = 0.08;
/** After the release the voice is silent; stop it a little later */
const TAIL_S = 0.6;
const PEAK = 0.28;
/** A held note starts dying away after this long, slowly */
const HELD_FADE_DELAY_S = 0.6;
const HELD_FADE_TIME_CONSTANT_S = 1.6;
const CUT_TIME_CONSTANT_S = 0.02;
const CUT_TAIL_S = 0.1;
/** Harmonic amplitudes of a soft piano-like tone (sine terms, index 1 = fundamental) */
const HARMONICS = [0, 1, 0.55, 0.35, 0.22, 0.14, 0.09, 0.05, 0.03];

/**
 * A small synthesized piano: one oscillator per note with a periodic wave rich
 * in harmonics and a percussive envelope. Every note is scheduled on the audio
 * clock, so sequences keep exact time.
 */
export function createPianoSynth(ctx: AudioContext) {
	let wave: PeriodicWave | null = null;
	const getWave = () => {
		wave ??= ctx.createPeriodicWave(
			new Float32Array(HARMONICS.length),
			new Float32Array(HARMONICS),
		);
		return wave;
	};

	/**
	 * Plays a note at `time` (audio clock, seconds). With a `duration` it releases by
	 * itself; without one it rings, fading like a held piano key, until `release`.
	 * `velocity` (0–1) scales the loudness.
	 */
	function play(
		midi: number,
		time: number,
		duration?: number,
		velocity = 1,
	): Voice {
		const peak = PEAK * Math.min(1, Math.max(0, velocity));
		const oscillator = ctx.createOscillator();
		oscillator.setPeriodicWave(getWave());
		oscillator.frequency.value = midiToFrequency(midi);
		const gain = ctx.createGain();
		gain.gain.setValueAtTime(0, time);
		gain.gain.linearRampToValueAtTime(peak, time + ATTACK_S);
		gain.gain.setTargetAtTime(
			peak * SUSTAIN,
			time + ATTACK_S,
			DECAY_TIME_CONSTANT_S,
		);
		oscillator.connect(gain);
		gain.connect(ctx.destination);
		oscillator.start(time);
		if (duration == null) {
			// A held key keeps sounding but slowly dies away, as on a real piano
			gain.gain.setTargetAtTime(
				0,
				time + HELD_FADE_DELAY_S,
				HELD_FADE_TIME_CONSTANT_S,
			);
		} else {
			gain.gain.setTargetAtTime(
				0,
				time + duration,
				RELEASE_TIME_CONSTANT_S,
			);
			oscillator.stop(time + duration + TAIL_S);
		}
		return { oscillator, gain };
	}

	/** Ends a held note (or any voice) with the normal release. */
	function release(voice: Voice) {
		fadeOut(voice, RELEASE_TIME_CONSTANT_S, TAIL_S);
	}

	/** Silences a voice right away, with a short fade to avoid a click. */
	function cut(voice: Voice) {
		fadeOut(voice, CUT_TIME_CONSTANT_S, CUT_TAIL_S);
	}

	function fadeOut(voice: Voice, timeConstant: number, tail: number) {
		const now = ctx.currentTime;
		// Events already started stay, so the level fades from where it is now
		voice.gain.gain.cancelScheduledValues(now);
		voice.gain.gain.setTargetAtTime(0, now, timeConstant);
		voice.oscillator.stop(now + tail);
	}

	return { play, release, cut };
}

export type PianoSynth = ReturnType<typeof createPianoSynth>;
