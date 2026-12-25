import { Note } from 'tonal';

import { isExerciseTypeId } from './catalog';
import { type Melody, type ScoreNote, NOTE_BEATS } from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null;

function isScoreNote(value: unknown): value is ScoreNote {
	if (!Array.isArray(value) || value.length !== 2) return false;
	const [pitch, beats]: unknown[] = value;
	return (
		typeof pitch === 'string' &&
		Note.midi(pitch) != null &&
		NOTE_BEATS.some(b => b === beats)
	);
}

function isMelody(value: unknown): value is Melody {
	if (!isRecord(value)) return false;
	const { id, typeId, title, tonic, mode, beatsPerMeasure, notes } = value;
	if (
		typeof id !== 'string' ||
		!isExerciseTypeId(typeId) ||
		typeof title !== 'string' ||
		typeof tonic !== 'string' ||
		(mode !== 'major' && mode !== 'minor') ||
		typeof beatsPerMeasure !== 'number' ||
		!Array.isArray(notes) ||
		notes.length === 0 ||
		!notes.every(isScoreNote)
	)
		return false;
	// Every measure must be full, with no note across a barline
	let filled = 0;
	for (const [, beats] of notes) {
		filled += beats;
		if (filled > beatsPerMeasure) return false;
		if (filled === beatsPerMeasure) filled = 0;
	}
	return filled === 0;
}

/** Melodies read from a file, with the ids (or positions) of those left out as invalid. */
export function parseMelodies(data: unknown): {
	melodies: Melody[];
	invalid: string[];
} {
	if (!Array.isArray(data)) return { melodies: [], invalid: ['file'] };
	const melodies: Melody[] = [];
	const invalid: string[] = [];
	data.forEach((item: unknown, i) => {
		if (isMelody(item)) melodies.push(item);
		else
			invalid.push(
				isRecord(item) && typeof item.id === 'string' ? item.id : `#${i + 1}`,
			);
	});
	return { melodies, invalid };
}
