import { off, onValue, ref } from 'firebase/database';
import { useEffect } from 'react';
import { create } from 'zustand';

import { db } from '@/lib/firebase';

import type { Family } from './types';

type FamiliesState = {
	families: Family[];
	loading: boolean;
	error: string | null;
};

const useFamiliesStore = create<FamiliesState>(() => ({
	families: [],
	loading: true,
	error: null,
}));

let subscribed = false;
function subscribe() {
	if (subscribed) return;
	subscribed = true;
	const familiesRef = ref(db, '/families');
	onValue(
		familiesRef,
		snapshot => {
			const value = snapshot.val();
			const families: Family[] = value ? Object.values(value) : [];
			useFamiliesStore.setState({ families, loading: false, error: null });
		},
		error => {
			useFamiliesStore.setState({ loading: false, error: error.message });
			subscribed = false;
			off(familiesRef);
		},
	);
}

/** Le categorie di respirazione, lette una volta e condivise tra le schermate. */
export function useFamilies() {
	useEffect(subscribe, []);
	return useFamiliesStore();
}

export function useFamily(familyId: string | undefined) {
	const state = useFamilies();
	const family = state.families.find(f => f.id === familyId);
	return { ...state, family };
}
