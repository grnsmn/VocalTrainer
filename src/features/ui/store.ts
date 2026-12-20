import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Language = 'it' | 'en';

type UiState = {
	/** Desktop sidebar: null = decided by window width, true/false = user's choice */
	sidebarCollapsed: boolean | null;
	setSidebarCollapsed: (v: boolean) => void;
	language: Language | null;
	setLanguage: (language: Language) => void;
};

export const useUi = create<UiState>()(
	persist(
		set => ({
			sidebarCollapsed: null,
			setSidebarCollapsed: v => set({ sidebarCollapsed: v }),
			language: null,
			setLanguage: language => set({ language }),
		}),
		{ name: 'vocal-trainer-ui', storage: createJSONStorage(() => AsyncStorage) },
	),
);
