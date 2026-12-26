import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_BPM } from './bpm';
import type { ExerciseTypeId } from './catalog';
import type { Key, StartOctave } from './keys';
import { DEFAULT_VOICE_RANGE, type PracticeMode } from './laps';
import type { NoteRange } from './types';

type PianoState = {
	key: Key;
	setKey: (key: Key) => void;
	octave: StartOctave;
	setOctave: (octave: StartOctave) => void;
	bpm: number;
	setBpm: (bpm: number) => void;
	mode: PracticeMode;
	setMode: (mode: PracticeMode) => void;
	/** Once it has been used, the player stops suggesting it */
	climbTried: boolean;
	voiceRange: NoteRange;
	setVoiceRange: (voiceRange: NoteRange) => void;
	/** Where "Continue" goes */
	lastTypeId: ExerciseTypeId | null;
	setLastTypeId: (typeId: ExerciseTypeId) => void;
};

export const usePiano = create<PianoState>()(
	persist(
		set => ({
			key: 'C',
			setKey: key => set({ key }),
			octave: 3,
			setOctave: octave => set({ octave }),
			bpm: DEFAULT_BPM,
			setBpm: bpm => set({ bpm }),
			mode: 'once',
			setMode: mode =>
				set(mode === 'climb' ? { mode, climbTried: true } : { mode }),
			climbTried: false,
			voiceRange: DEFAULT_VOICE_RANGE,
			setVoiceRange: voiceRange => set({ voiceRange }),
			lastTypeId: null,
			setLastTypeId: lastTypeId => set({ lastTypeId }),
		}),
		{
			name: 'vocal-trainer-piano',
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);
