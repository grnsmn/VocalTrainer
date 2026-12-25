/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type ExerciseTypeId, findType } from '../catalog';
import type { Key, StartOctave } from '../keys';
import { scoreToMusicXml } from '../musicxml';
import { patternScore } from '../patterns';
import type { Score } from '../types';

function xml(id: ExerciseTypeId, key: Key, octave: StartOctave) {
	const type = findType(id);
	assert.ok(type);
	return scoreToMusicXml(patternScore(type, key, octave));
}

describe('scoreToMusicXml', () => {
	it('writes every note, in measures of four', () => {
		const score = xml('major', 'C', 4);
		assert.equal(score.match(/<note>/g)?.length, 15);
		assert.equal(score.match(/<measure /g)?.length, 4);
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
		assert.match(xml('major', 'D', 3), /<fifths>2<\/fifths>/);
		assert.match(xml('major', 'F', 3), /<fifths>-1<\/fifths>/);
		assert.match(xml('naturalMinor', 'A', 3), /<fifths>0<\/fifths>/);
	});
	it('writes altered notes with their spelling', () => {
		assert.match(
			xml('major', 'F', 3),
			/<step>B<\/step><alter>-1<\/alter><octave>3/,
		);
		assert.match(
			xml('harmonicMinor', 'A', 3),
			/<step>G<\/step><alter>1<\/alter><octave>4/,
		);
	});
	it('picks the clef from the octave', () => {
		assert.match(xml('major', 'C', 2), /<sign>F<\/sign><line>4<\/line><\/clef>/);
		assert.match(xml('major', 'C', 3), /<clef-octave-change>-1</);
		assert.match(xml('major', 'C', 4), /<sign>G<\/sign><line>2<\/line><\/clef>/);
	});
});
