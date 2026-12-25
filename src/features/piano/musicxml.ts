import { Note } from 'tonal';

import { type ClefId, clefOf } from './staff';
import type { NoteBeats, Score, ScoreNote } from './types';

/** MusicXML time units in a quarter note: enough for eighth notes */
const DIVISIONS = 2;

const NOTE_TYPES: Record<NoteBeats, string> = {
	0.5: '<type>eighth</type>',
	1: '<type>quarter</type>',
	1.5: '<type>quarter</type><dot/>',
	2: '<type>half</type>',
	3: '<type>half</type><dot/>',
	4: '<type>whole</type>',
};

type Clef = { sign: 'G' | 'F'; line: number; octaveChange?: number };

const CLEFS: Record<ClefId, Clef> = {
	bass: { sign: 'F', line: 4 },
	tenor: { sign: 'G', line: 2, octaveChange: -1 },
	treble: { sign: 'G', line: 2 },
};

function noteXml([pitch, beats]: ScoreNote): string {
	const { letter, alt, oct } = Note.get(pitch);
	const alter = alt ? `<alter>${alt}</alter>` : '';
	return `<note><pitch><step>${letter}</step>${alter}<octave>${oct}</octave></pitch><duration>${beats * DIVISIONS}</duration>${NOTE_TYPES[beats]}</note>`;
}

function attributesXml(score: Score): string {
	const clef = CLEFS[clefOf(score.octave)];
	const octaveChange = clef.octaveChange
		? `<clef-octave-change>${clef.octaveChange}</clef-octave-change>`
		: '';
	return `<attributes><divisions>${DIVISIONS}</divisions><key><fifths>${score.fifths}</fifths></key><time><beats>${score.beatsPerMeasure}</beats><beat-type>4</beat-type></time><clef><sign>${clef.sign}</sign><line>${clef.line}</line>${octaveChange}</clef></attributes>`;
}

/** Splits the notes at the barlines. */
function toMeasures(
	notes: readonly ScoreNote[],
	beatsPerMeasure: number,
): ScoreNote[][] {
	const measures: ScoreNote[][] = [];
	let filled = beatsPerMeasure;
	for (const note of notes) {
		if (filled >= beatsPerMeasure) {
			measures.push([]);
			filled = 0;
		}
		measures.at(-1)?.push(note);
		filled += note[1];
	}
	return measures;
}

/** The score as a MusicXML document with one staff. */
export function scoreToMusicXml(score: Score): string {
	const measures = toMeasures(score.notes, score.beatsPerMeasure).map((notes, i, all) => {
		const attributes = i === 0 ? attributesXml(score) : '';
		const barline =
			i === all.length - 1
				? '<barline location="right"><bar-style>light-heavy</bar-style></barline>'
				: '';
		return `<measure number="${i + 1}">${attributes}${notes.map(noteXml).join('')}${barline}</measure>`;
	});
	return `<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${measures.join('')}</part></score-partwise>`;
}
