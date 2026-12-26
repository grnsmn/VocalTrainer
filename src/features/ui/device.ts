import { Platform } from 'react-native';

/** A browser with a mouse, so likely a keyboard too. The width does not tell. */
export const isComputer = (): boolean =>
	Platform.OS === 'web' &&
	typeof window !== 'undefined' &&
	window.matchMedia('(hover: hover) and (pointer: fine)').matches;
