/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseMelodies } from '../parseMelodies';

const VALID = {
	id: 'mine',
	typeId: 'major',
	title: 'Mine',
	tonic: 'C',
	mode: 'major',
	beatsPerMeasure: 2,
	notes: [
		['C4', 0.5],
		['D4', 0.5],
		['E4', 1],
		['C4', 2],
	],
};

describe('parseMelodies', () => {
	it('accepts full measures', () => {
		assert.deepEqual(parseMelodies([VALID]), { melodies: [VALID], invalid: [] });
	});
	it('leaves out wrong measures, pitches and lengths', () => {
		const { melodies, invalid } = parseMelodies([
			{ ...VALID, id: 'short', notes: [['C4', 1]] },
			{ ...VALID, id: 'across', notes: [['C4', 1], ['C4', 2], ['C4', 1]] },
			{ ...VALID, id: 'pitch', notes: [['H4', 2]] },
			{ ...VALID, id: 'length', notes: [['C4', 0.7]] },
			{ ...VALID, id: 'type', typeId: 'nope' },
			null,
		]);
		assert.deepEqual(melodies, []);
		assert.deepEqual(invalid, ['short', 'across', 'pitch', 'length', 'type', '#6']);
	});
	it('rejects a file that is not a list', () => {
		assert.deepEqual(parseMelodies({}), { melodies: [], invalid: ['file'] });
	});
});
