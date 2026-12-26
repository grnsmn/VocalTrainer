/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { countInBeats, lapBeats, momentAt, noteStarts } from '../timing';
import type { ScoreNote } from '../types';

const NOTES: ScoreNote[] = [
	['C4', 0.5],
	['D4', 0.5],
	['E4', 2],
];

describe('noteStarts', () => {
	it('adds up the lengths', () => {
		assert.deepEqual(noteStarts(NOTES), [0, 0.5, 1]);
	});
});

describe('countInBeats', () => {
	it('is one measure, or two of 2/4', () => {
		const inMeter = (beatsPerMeasure: number) =>
			countInBeats({ beatsPerMeasure });
		assert.deepEqual([2, 3, 4].map(inMeter), [4, 3, 4]);
	});
});

describe('lapBeats', () => {
	it('adds the count-in to the notes', () => {
		const lap = { octave: 4, fifths: 0, chord: [], notes: NOTES } as const;
		assert.equal(lapBeats({ ...lap, beatsPerMeasure: 3 }), 6);
	});
});

describe('momentAt', () => {
	it('counts down, also before the first beat sounds', () => {
		assert.deepEqual(momentAt(-0.1, 3, NOTES), { phase: 'countIn', beatsLeft: 3 });
		assert.deepEqual(momentAt(2.9, 3, NOTES), { phase: 'countIn', beatsLeft: 1 });
	});
	it('follows notes of different lengths', () => {
		assert.deepEqual(momentAt(3, 3, NOTES), { phase: 'notes', index: 0 });
		assert.deepEqual(momentAt(3.5, 3, NOTES), { phase: 'notes', index: 1 });
		assert.deepEqual(momentAt(5.9, 3, NOTES), { phase: 'notes', index: 2 });
	});
	it('starts from the first note without a count-in', () => {
		assert.deepEqual(momentAt(-0.1, 0, NOTES), { phase: 'notes', index: 0 });
	});
	it('ends after the last note', () => {
		assert.deepEqual(momentAt(6, 3, NOTES), { phase: 'done' });
		assert.deepEqual(momentAt(3, 3, []), { phase: 'done' });
	});
});
