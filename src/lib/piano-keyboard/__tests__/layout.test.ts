/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { layoutKeyboard } from '../layout';

describe('layoutKeyboard', () => {
	it('lays out one octave C4–C5: 8 white keys, 5 black', () => {
		const { keys, width } = layoutKeyboard(60, 72, 40);
		assert.equal(keys.filter(k => !k.black).length, 8);
		assert.equal(keys.filter(k => k.black).length, 5);
		assert.equal(width, 8 * 40);
	});
	it('puts white keys side by side and black keys on the line between', () => {
		const { keys } = layoutKeyboard(60, 64, 40);
		const [c, cSharp, d] = keys;
		assert.equal(c.left, 0);
		assert.equal(d.left, 40);
		assert.equal(cSharp.left + cSharp.width / 2, 40);
	});
	it('widens a range that starts or ends on a black key', () => {
		const { keys } = layoutKeyboard(61, 63, 40);
		assert.equal(keys[0].note, 'C4');
		assert.equal(keys.at(-1)?.note, 'E4');
	});
	it('works with a single key', () => {
		const { keys, width } = layoutKeyboard(60, 60, 40);
		assert.equal(keys.length, 1);
		assert.equal(width, 40);
	});
});
