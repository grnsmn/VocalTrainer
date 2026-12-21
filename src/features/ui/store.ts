import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Language = 'it' | 'en';
/** Note names: Do Re Mi (Italian) or C D E (international) */
export type NoteNaming = 'italian' | 'international';

type UiState = {
	/** Desktop sidebar: null = decided by window width, true/false = user's choice */
	sidebarCollapsed: boolean | null;
	setSidebarCollapsed: (v: boolean) => void;
	language: Language | null;
	setLanguage: (language: Language) => void;
	/** null = follows the language */
	noteNaming: NoteNaming | null;
	setNoteNaming: (noteNaming: NoteNaming) => void;
	/** The piano screen's "How it works" card is collapsed */
	pianoIntroCollapsed: boolean;
	setPianoIntroCollapsed: (collapsed: boolean) => void;
};

export const useUi = create<UiState>()(
	persist(
		set => ({
			sidebarCollapsed: null,
			setSidebarCollapsed: v => set({ sidebarCollapsed: v }),
			language: null,
			setLanguage: language => set({ language }),
			noteNaming: null,
			setNoteNaming: noteNaming => set({ noteNaming }),
			pianoIntroCollapsed: false,
			setPianoIntroCollapsed: pianoIntroCollapsed => set({ pianoIntroCollapsed }),
		}),
		{ name: 'vocal-trainer-ui', storage: createJSONStorage(() => AsyncStorage) },
	),
);
