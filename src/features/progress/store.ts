import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type LastActivity =
	| { kind: 'breathing'; familyId: string; exerciseId: string; title: string; subtitle: string }
	| { kind: 'vocal'; category: string; title: string; subtitle: string };

type ProgressState = {
	completed: string[];
	/** Days (YYYY-MM-DD) with at least one completed exercise */
	days: string[];
	last: LastActivity | null;
	markCompleted: (exerciseId: string) => void;
	setLast: (activity: LastActivity) => void;
};

export const today = (d = new Date()) =>
	`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const useProgress = create<ProgressState>()(
	persist(
		set => ({
			completed: [],
			days: [],
			last: null,
			markCompleted: id =>
				set(s => ({
					completed: s.completed.includes(id) ? s.completed : [...s.completed, id],
					days: s.days.includes(today()) ? s.days : [...s.days, today()],
				})),
			setLast: last => set({ last }),
		}),
		{
			name: 'vocal-trainer-progress',
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);

/** Consecutive days up to today (or yesterday, if there is no training yet today). */
export function streak(days: string[]): number {
	const set = new Set(days);
	const d = new Date();
	if (!set.has(today(d))) d.setDate(d.getDate() - 1);
	let n = 0;
	while (set.has(today(d))) {
		n++;
		d.setDate(d.getDate() - 1);
	}
	return n;
}
