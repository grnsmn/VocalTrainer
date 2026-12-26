import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

/** Keeps the screen on while `active`. Where it is not supported, nothing happens. */
export function useKeepAwake(active: boolean, tag: string) {
	useEffect(() => {
		if (!active) return;
		activateKeepAwakeAsync(tag).catch(() => {});
		return () => {
			deactivateKeepAwake(tag).catch(() => {});
		};
	}, [active, tag]);
}
