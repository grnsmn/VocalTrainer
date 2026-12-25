/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findType } from '../catalog';
import { exercisesOf, scoreFits } from '../exercises';
import { MELODIES, placeMelody } from '../melodies';

function melody(id: string) {
	const found = MELODIES.find(m => m.id === id);
	assert.ok(found);
	return found;
}

describe('MELODIES', () => {
	it('all fill two 4/4 measures and start and end on the tonic', () => {
		for (const m of MELODIES) {
			const beats = m.notes.reduce((sum, [, b]) => sum + b, 0);
			assert.equal(beats, 8, m.id);
			assert.equal(m.notes[0][0], `${m.tonic}4`, m.id);
			assert.equal(m.notes.at(-1)?.[0], `${m.tonic}4`, m.id);
		}
	});
	it('all fit the keyboard in octaves 2 and 3', () => {
		for (const m of MELODIES) {
			assert.ok(scoreFits(placeMelody(m, 2)), m.id);
			assert.ok(scoreFits(placeMelody(m, 3)), m.id);
		}
	});
});

describe('placeMelody', () => {
	it('moves the whole melody, across the octave change too', () => {
		const pitches = placeMelody(melody('thirds'), 3).notes.map(([p]) => p);
		assert.equal(pitches.join(' '), 'F3 G3 A3 C4 Bb3 A3 G3 F3');
	});
	it('gives the chord and the signature of its key', () => {
		const major = placeMelody(melody('steps'), 3);
		assert.deepEqual(major.chord, ['C3', 'E3', 'G3']);
		const minor = placeMelody(melody('minor'), 3);
		assert.deepEqual(minor.chord, ['A3', 'C4', 'E4']);
		assert.equal(minor.fifths, 0);
	});
});

describe('scoreFits', () => {
	it('rejects notes past the ends of the keyboard', () => {
		const base = placeMelody(melody('steps'), 4);
		assert.equal(scoreFits({ ...base, notes: [['D5', 1]] }), false);
		assert.equal(scoreFits({ ...base, notes: [['B1', 1]] }), false);
	});
});

describe('exercisesOf', () => {
	it('starts with the pattern, then the melodies of that type', () => {
		const type = findType('majorTriad');
		assert.ok(type);
		assert.deepEqual(
			exercisesOf(type, MELODIES).map(e => e.id),
			['pattern', 'arpeggio'],
		);
	});
});
