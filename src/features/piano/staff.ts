import { Note } from 'tonal';

/** Clefs singers read: bass, treble an octave down (tenor), treble. */
export type ClefId = 'bass' | 'tenor' | 'treble';

/** The clef for notes from this octave up: every octave starts on the same C. */
export function clefOf(octave: number): ClefId {
	if (octave <= 2) return 'bass';
	return octave === 3 ? 'tenor' : 'treble';
}

const LETTERS = 'CDEFGAB';
const stepsFromC0 = (letter: string, octave: number) =>
	LETTERS.indexOf(letter) + LETTERS.length * octave;

/** The note on each clef's lowest line. */
const BOTTOM_LINE: Record<ClefId, number> = {
	bass: stepsFromC0('G', 2),
	tenor: stepsFromC0('E', 3),
	treble: stepsFromC0('E', 4),
};
/** The top line, counting lines and spaces up from the lowest line */
const TOP_LINE_STEP = 8;

export type StaffNote = {
	clef: ClefId;
	/** Lines and spaces above the lowest line; negative below it */
	step: number;
	/** Steps of the short lines the note needs outside the staff */
	ledgerSteps: number[];
	accidental: string;
};

/** Where a note is written on the staff, or null if it is not a note. */
export function staffNote(name: string): StaffNote | null {
	const { letter, oct, acc, empty } = Note.get(name);
	if (empty || oct == null) return null;
	const clef = clefOf(oct);
	const step = stepsFromC0(letter, oct) - BOTTOM_LINE[clef];
	const ledgerSteps: number[] = [];
	for (let s = -2; s >= step; s -= 2) ledgerSteps.push(s);
	for (let s = TOP_LINE_STEP + 2; s <= step; s += 2) ledgerSteps.push(s);
	return { clef, step, ledgerSteps, accidental: acc };
}
