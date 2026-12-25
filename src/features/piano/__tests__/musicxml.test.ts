/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { MELODIES, placeMelody } from '../melodies';
import { scoreToMusicXml } from '../musicxml';
import type { Score } from '../types';

function xml(id: string, octave: 2 | 3 | 4) {
	const melody = MELODIES.find(m => m.id === id);
	assert.ok(melody);
	return scoreToMusicXml(placeMelody(melody, octave));
}

describe('scoreToMusicXml', () => {
	it('writes every note, in measures of four', () => {
		const score = xml('steps', 4);
		assert.equal(score.match(/<note>/g)?.length, 8);
		assert.equal(score.match(/<measure /g)?.length, 2);
	});
	it('splits measures by note length and writes each length', () => {
		const waltz: Score = {
			octave: 4,
			fifths: 0,
			chord: [],
			beatsPerMeasure: 3,
			notes: [
				['C4', 0.5],
				['D4', 0.5],
				['E4', 2],
				['C4', 3],
			],
		};
		const [, first, second] = scoreToMusicXml(waltz).split('<measure ');
		assert.match(first, /<beats>3</);
		assert.equal(first.match(/<type>eighth</g)?.length, 2);
		assert.match(first, /<duration>4<\/duration><type>half<\/type><\/note>/);
		assert.match(second, /<duration>6<\/duration><type>half<\/type><dot\/>/);
	});
	it('writes the key signature, sharps, flats and minor', () => {
		assert.match(xml('arpeggio', 4), /<fifths>2<\/fifths>/);
		assert.match(xml('thirds', 4), /<fifths>-1<\/fifths>/);
		assert.match(xml('minor', 4), /<fifths>0<\/fifths>/);
	});
	it('writes altered notes with their spelling', () => {
		assert.match(
			xml('thirds', 4),
			/<step>B<\/step><alter>-1<\/alter><octave>4/,
		);
		assert.match(
			xml('minor', 4),
			/<step>G<\/step><alter>1<\/alter><octave>4/,
		);
	});
	it('picks the clef from the octave', () => {
		assert.match(xml('steps', 2), /<sign>F<\/sign><line>4<\/line><\/clef>/);
		assert.match(xml('steps', 3), /<clef-octave-change>-1</);
		assert.match(xml('steps', 4), /<sign>G<\/sign><line>2<\/line><\/clef>/);
	});
});
