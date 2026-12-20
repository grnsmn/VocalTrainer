/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isBlackKey, midiToFrequency, midiToNote, noteToMidi } from '../notes';

describe('noteToMidi', () => {
	it('reads naturals, sharps and flats', () => {
		assert.equal(noteToMidi('C4'), 60);
		assert.equal(noteToMidi('A4'), 69);
		assert.equal(noteToMidi('F#2'), 42);
		assert.equal(noteToMidi('Db3'), noteToMidi('C#3'));
	});
	it('handles octave edges and lowercase', () => {
		assert.equal(noteToMidi('B3'), 59);
		assert.equal(noteToMidi('Cb4'), 59);
		assert.equal(noteToMidi('c-1'), 0);
	});
	it('rejects what is not a note', () => {
		assert.equal(noteToMidi('H2'), null);
		assert.equal(noteToMidi('C'), null);
		assert.equal(noteToMidi(''), null);
	});
});

describe('midiToNote', () => {
	it('names notes with sharps and round-trips', () => {
		assert.equal(midiToNote(61), 'C#4');
		for (let midi = 0; midi <= 127; midi += 1)
			assert.equal(noteToMidi(midiToNote(midi)), midi);
	});
});

describe('isBlackKey and midiToFrequency', () => {
	it('knows the black keys of an octave', () => {
		const black = [...Array(12).keys()].filter(step =>
			isBlackKey(60 + step),
		);
		assert.deepEqual(black, [1, 3, 6, 8, 10]);
	});
	it('tunes A4 to 440 Hz and doubles per octave', () => {
		assert.equal(midiToFrequency(69), 440);
		assert.equal(midiToFrequency(81), 880);
	});
});
