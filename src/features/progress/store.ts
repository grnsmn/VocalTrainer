import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { dayOf, withDay } from './days';

export type LastActivity =
	| { kind: 'breathing'; familyId: string; exerciseId: string; title: string; subtitle: string }
	| { kind: 'vocal'; category: string; title: string; subtitle: string };

type ProgressState = {
	completed: string[];
	/** Days (YYYY-MM-DD) with some training: breathing, vocal tracks or piano */
	days: string[];
	last: LastActivity | null;
	markCompleted: (exerciseId: string) => void;
	markTrained: () => void;
	setLast: (activity: LastActivity) => void;
};

export const useProgress = create<ProgressState>()(
	persist(
		set => ({
			completed: [],
			days: [],
			last: null,
			markCompleted: id =>
				set(s => ({
					completed: s.completed.includes(id) ? s.completed : [...s.completed, id],
					days: withDay(s.days, dayOf()),
				})),
			markTrained: () => set(s => ({ days: withDay(s.days, dayOf()) })),
			setLast: last => set({ last }),
		}),
		{
			name: 'vocal-trainer-progress',
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);
