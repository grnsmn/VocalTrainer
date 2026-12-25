/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { Note } from 'tonal';

import { EXERCISE_TYPES, type ExerciseTypeId, findType } from '../catalog';
import { type Key, KEYS, type StartOctave } from '../keys';
import { fittingOctaves, nearestOctave, scoreFits } from '../octaves';
import { patternScore } from '../patterns';

function score(id: ExerciseTypeId, key: Key, octave: StartOctave) {
	const type = findType(id);
	assert.ok(type);
	return patternScore(type, key, octave);
}
const pitches = (id: ExerciseTypeId, key: Key, octave: StartOctave) =>
	score(id, key, octave)
		.notes.map(([pitch]) => pitch)
		.join(' ');

describe('patternScore', () => {
	it('runs up one octave and back down', () => {
		assert.equal(
			pitches('majorPentatonic', 'C', 2),
			'C2 D2 E2 G2 A2 C3 A2 G2 E2 D2 C2',
		);
		assert.equal(pitches('majorTriad', 'D', 3), 'D3 F#3 A3 D4 A3 F#3 D3');
	});
	it('comes down the melodic minor as the natural minor', () => {
		assert.equal(
			pitches('melodicMinor', 'A', 2),
			'A2 B2 C3 D3 E3 F#3 G#3 A3 G3 F3 E3 D3 C3 B2 A2',
		);
	});
	it('sings an interval on every degree that has it, up then down', () => {
		assert.equal(
			pitches('minorThird', 'C', 3),
			'D3 F3 E3 G3 A3 C4 B3 D4 D4 B3 C4 A3 G3 E3 F3 D3 C3',
		);
		assert.equal(pitches('majorSeventh', 'C', 3), 'C3 B3 F3 E4 E4 F3 B3 C3 C3');
	});
	it('writes the chromatic scale with sharps up and flats down', () => {
		const notes = pitches('chromatic', 'C', 3).split(' ');
		assert.equal(notes.length, 25);
		assert.equal(notes[1], 'C#3');
		assert.equal(notes.at(-2), 'Db3');
	});
	it('writes modes with the signature of their major key', () => {
		assert.equal(score('dorian', 'D', 3).fifths, 0);
		assert.equal(score('lydian', 'F', 3).fifths, 0);
		assert.equal(score('locrian', 'B', 3).fifths, 0);
		assert.equal(score('mixolydian', 'G', 3).fifths, 0);
	});
	it('picks the tonic name that is easier to read', () => {
		assert.match(pitches('major', 'D#', 3), /^Eb3 F3 G3 Ab3/);
		assert.match(pitches('naturalMinor', 'G#', 3), /^G#3 A#3 B3/);
	});
	it('gives the chord of the type', () => {
		assert.deepEqual(score('naturalMinor', 'A', 3).chord, ['A3', 'C4', 'E4']);
		assert.deepEqual(score('diminishedTriad', 'B', 3).chord, ['B3', 'D4', 'F4']);
	});
	it('is right for every type and key', () => {
		for (const type of EXERCISE_TYPES)
			for (const key of KEYS) {
				const name = `${type.id} in ${key}`;
				const { notes, fifths, beatsPerMeasure } = patternScore(type, key, 3);
				assert.ok(Math.abs(fifths) <= 7, `${name}: signature ${fifths}`);
				assert.ok(notes.every(([p]) => Note.midi(p) != null), name);
				const total = notes.reduce((sum, [, beats]) => sum + beats, 0);
				assert.equal(total % beatsPerMeasure, 0, name);
				assert.equal(
					Note.midi(notes.at(-1)?.[0] ?? ''),
					Note.midi(`${key}3`),
					`${name}: ends on the tonic`,
				);
			}
	});
	it('fits the keyboard in at least one octave, in every key', () => {
		for (const type of EXERCISE_TYPES)
			for (const key of KEYS) {
				const fitting = fittingOctaves(o => patternScore(type, key, o));
				assert.ok(fitting.length > 0, `${type.id} in ${key}`);
			}
	});
});

describe('scoreFits', () => {
	it('rejects notes past the ends of the keyboard', () => {
		const base = score('majorTriad', 'C', 4);
		assert.equal(scoreFits(base), true);
		assert.equal(scoreFits({ ...base, notes: [['D5', 1]] }), false);
		assert.equal(scoreFits({ ...base, notes: [['B1', 1]] }), false);
	});
});

describe('nearestOctave', () => {
	it('keeps the wanted octave, else goes down, else takes the first', () => {
		assert.equal(nearestOctave([2, 3], 3), 3);
		assert.equal(nearestOctave([2, 3], 4), 3);
		assert.equal(nearestOctave([3, 4], 2), 3);
		assert.equal(nearestOctave([], 2), 2);
	});
});
