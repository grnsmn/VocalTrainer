/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { Note } from 'tonal';

import { EXERCISE_TYPES, findType } from '../catalog';
import { climbScores, DEFAULT_VOICE_RANGE, lapAt, moveRange } from '../laps';
import type { NoteRange, Score } from '../types';

function climb(range: NoteRange): Score[] {
	const major = findType('major');
	assert.ok(major);
	return climbScores(major, range);
}
const tonics = (scores: Score[]) => scores.map(({ chord }) => chord[0]);

describe('climbScores', () => {
	it('starts on the lowest note and stops before passing the highest', () => {
		assert.deepEqual(tonics(climb({ low: 'A2', high: 'C4' })), [
			'A2',
			'Bb2',
			'B2',
			'C3',
		]);
	});
	it('is empty when the voice is narrower than the exercise', () => {
		assert.deepEqual(climb({ low: 'C3', high: 'B3' }), []);
	});
	it('climbs by one semitone inside the default range, for every type', () => {
		const low = Note.midi(DEFAULT_VOICE_RANGE.low) ?? Number.NaN;
		const high = Note.midi(DEFAULT_VOICE_RANGE.high) ?? Number.NaN;
		for (const type of EXERCISE_TYPES) {
			const scores = climbScores(type, DEFAULT_VOICE_RANGE);
			assert.ok(scores.length > 0, type.id);
			const lasts = scores.map(({ notes }) => Note.midi(notes.at(-1)?.[0] ?? ''));
			lasts.forEach((midi, i) =>
				assert.equal(midi, (lasts[0] ?? 0) + i, type.id),
			);
			for (const { notes } of scores)
				for (const [pitch] of notes) {
					const midi = Note.midi(pitch) ?? Number.NaN;
					assert.ok(midi >= low && midi <= high, `${type.id}: ${pitch}`);
				}
		}
	});
});

describe('lapAt', () => {
	const scores = climb({ low: 'C3', high: 'D4' });
	it('goes through the scores and ends', () => {
		assert.equal(scores.length, 3);
		assert.equal(lapAt('climb', scores)(2), scores[2]);
		assert.equal(lapAt('climb', scores)(3), undefined);
		assert.equal(lapAt('once', scores.slice(0, 1))(1), undefined);
	});
	it('never ends when repeating', () => {
		assert.equal(lapAt('repeat', scores)(99), scores[0]);
		assert.equal(lapAt('repeat', [])(0), undefined);
	});
});

describe('moveRange', () => {
	it('moves one end by a semitone', () => {
		assert.deepEqual(moveRange({ low: 'A2', high: 'A4' }, 'low', 1), {
			low: 'A#2',
			high: 'A4',
		});
	});
	it('stays on the keyboard and at least an octave wide', () => {
		assert.equal(moveRange({ low: 'C2', high: 'C4' }, 'low', -1), null);
		assert.equal(moveRange({ low: 'C3', high: 'C5' }, 'high', 1), null);
		assert.equal(moveRange({ low: 'C3', high: 'C4' }, 'high', -1), null);
	});
});
