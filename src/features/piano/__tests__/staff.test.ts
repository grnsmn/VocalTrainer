/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { clefOf, staffNote } from '../staff';

describe('clefOf', () => {
	it('changes clef at each C', () => {
		assert.deepEqual([2, 3, 4, 5].map(clefOf), [
			'bass',
			'tenor',
			'treble',
			'treble',
		]);
	});
});

describe('staffNote', () => {
	it('puts notes on lines and spaces', () => {
		assert.equal(staffNote('E4')?.step, 0);
		assert.equal(staffNote('B4')?.step, 4);
		assert.equal(staffNote('C5')?.step, 5);
		assert.equal(staffNote('G2')?.step, 0);
	});
	it('writes octave 3 like octave 4, in the tenor clef', () => {
		assert.deepEqual(staffNote('C3'), {
			clef: 'tenor',
			step: -2,
			ledgerSteps: [-2],
			accidental: '',
		});
		assert.equal(staffNote('C4')?.step, -2);
	});
	it('adds ledger lines only where the note needs them', () => {
		assert.deepEqual(staffNote('C2')?.ledgerSteps, [-2, -4]);
		assert.deepEqual(staffNote('D4')?.ledgerSteps, []);
		assert.deepEqual(staffNote('A5')?.ledgerSteps, [10]);
	});
	it('keeps the accidental apart from the position', () => {
		const sharp = staffNote('F#3');
		assert.equal(sharp?.accidental, '#');
		assert.equal(sharp?.step, staffNote('F3')?.step);
	});
	it('is null for something that is not a note', () => {
		assert.equal(staffNote('H4'), null);
		assert.equal(staffNote('C'), null);
	});
});
