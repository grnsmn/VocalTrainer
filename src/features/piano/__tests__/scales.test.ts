/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildScaleSequence, KEYS, scaleFits, START_OCTAVES } from '../scales';

describe('buildScaleSequence', () => {
	it('goes up one octave and back down', () => {
		assert.deepEqual(buildScaleSequence('C', 'majorPentatonic', 2), [
			'C2',
			'D2',
			'E2',
			'G2',
			'A2',
			'C3',
			'A2',
			'G2',
			'E2',
			'D2',
			'C2',
		]);
	});
	it('crosses into the next octave in the middle of a scale', () => {
		assert.deepEqual(
			buildScaleSequence('A', 'naturalMinor', 3).slice(0, 3),
			['A3', 'B3', 'C4'],
		);
	});
	it('names notes with sharps only', () => {
		assert.ok(buildScaleSequence('F', 'naturalMajor', 2).includes('A#2'));
	});
	it('never goes past the top of the keyboard (C5)', () => {
		assert.deepEqual(buildScaleSequence('B', 'naturalMajor', 4), ['B4']);
	});
	it('starts and ends on the tonic whenever the scale fits', () => {
		for (const key of KEYS)
			for (const octave of START_OCTAVES) {
				if (!scaleFits(key, octave)) continue;
				const seq = buildScaleSequence(key, 'naturalMajor', octave);
				assert.equal(seq[0], `${key}${octave}`);
				assert.equal(seq.at(-1), `${key}${octave}`);
				assert.equal(seq.length, 15);
			}
	});
});

describe('scaleFits', () => {
	it('allows octave 4 only from C', () => {
		assert.equal(scaleFits('C', 4), true);
		assert.equal(scaleFits('C#', 4), false);
		assert.equal(scaleFits('B', 3), true);
	});
});
