import { useUi, type NoteNaming } from '@/features/ui/store';
import { useI18n } from '@/i18n';

const ITALIAN: Record<string, string> = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };

/** Note name in the chosen naming: "C#3" → "Do#3" (Italian) or "C#3" (international). Flats and double accidentals work too. */
export function noteLabel(note: string, naming: NoteNaming): string {
	const match = /^([A-G])(#{0,2}|b{0,2})(\d?)$/.exec(note);
	if (!match || naming === 'international') return note;
	const [, letter, accidental, octave] = match;
	return `${ITALIAN[letter]}${accidental}${octave}`;
}

/** The user's note naming; until they choose, it follows the app language. */
export function useNoteNaming(): NoteNaming {
	const chosen = useUi(s => s.noteNaming);
	const { language } = useI18n();
	return chosen ?? (language === 'it' ? 'italian' : 'international');
}
