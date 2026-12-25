import { Key as TonalKey, Note } from 'tonal';

import type { ExerciseType, Pattern } from './catalog';
import type { Key, StartOctave } from './keys';
import { NOTE_BEATS, type Score, type ScoreNote } from './types';

const BEATS_PER_MEASURE = 4;
const OCTAVE_SEMITONES = 12;
const MAJOR_SCALE = ['1P', '2M', '3M', '4P', '5P', '6M', '7M'];

const signatureOf = (tonic: string, signature: number): number =>
	TonalKey.majorKey(tonic).alteration + signature;

/** The name with fewer accidentals to read: D# major is written as Eb major. */
function readableTonic(key: Key, signature: number): string {
	const flat = Note.enharmonic(key);
	return Math.abs(signatureOf(flat, signature)) <
		Math.abs(signatureOf(key, signature))
		? flat
		: key;
}

function chromaticPitches(tonic: string): string[] {
	const start = Note.midi(tonic) ?? 0;
	const midis = Array.from({ length: OCTAVE_SEMITONES + 1 }, (_, i) => start + i);
	// As usually written: sharps going up, flats coming down
	return [
		...midis.map(m => Note.fromMidiSharps(m)),
		...midis.slice(0, -1).reverse().map(m => Note.fromMidi(m)),
	];
}

function intervalPitches(tonic: string, interval: string): string[] {
	const scale = MAJOR_SCALE.map(step => Note.transpose(tonic, step));
	const inScale = new Set(scale.map(note => Note.pitchClass(note)));
	const pairs = scale
		.map(low => [low, Note.transpose(low, interval)])
		.filter(([, high]) => inScale.has(Note.pitchClass(high)));
	return [
		...pairs.flat(),
		...pairs.reverse().flatMap(([low, high]) => [high, low]),
		tonic,
	];
}

/** The pattern's pitches, starting from a tonic with its octave ("Eb3"). */
function pitchesOf(pattern: Pattern, tonic: string): string[] {
	switch (pattern.kind) {
		case 'chromatic':
			return chromaticPitches(tonic);
		case 'interval':
			return intervalPitches(tonic, pattern.interval);
		case 'run': {
			const { steps, stepsDown = steps } = pattern;
			return [...steps, '8P', ...[...stepsDown].reverse()].map(step =>
				Note.transpose(tonic, step),
			);
		}
	}
}

/** Quarter notes, with the last one held to the end of its measure. */
function toQuarters(pitches: readonly string[]): ScoreNote[] {
	const last = pitches.length - 1;
	const left = BEATS_PER_MEASURE - (last % BEATS_PER_MEASURE);
	const lastBeats = NOTE_BEATS.find(beats => beats === left) ?? 1;
	return pitches.map((pitch, i) => [pitch, i === last ? lastBeats : 1]);
}

/** A type's pattern in a key, as a score to play and read. */
export function patternScore(
	type: ExerciseType,
	key: Key,
	octave: StartOctave,
): Score {
	const { pattern, signature, chord } = type;
	const chromatic = pattern.kind === 'chromatic';
	const tonic = `${chromatic ? key : readableTonic(key, signature)}${octave}`;
	return {
		octave,
		// Every note of the chromatic scale carries its own accidental
		fifths: chromatic ? 0 : signatureOf(Note.pitchClass(tonic), signature),
		chord: chord.map(step => Note.transpose(tonic, step)),
		beatsPerMeasure: BEATS_PER_MEASURE,
		notes: toQuarters(pitchesOf(pattern, tonic)),
	};
}
