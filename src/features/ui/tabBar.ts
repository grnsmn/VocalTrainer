import { BottomTabBarHeightContext } from 'expo-router/tabs';
import { useContext } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** From this width up, tabs become a sidebar. */
export const SIDEBAR_FROM = 768;
export const FLOAT_HEIGHT = 66;
export const FLOAT_MAX_WIDTH = 320;
export const FLOAT_MIN_SIDE = 24;

export const floatBottom = (bottomInset: number) => Math.max(bottomInset, 8) + 20;

/**
 * Bottom space a screen needs so its last item is not hidden behind the
 * floating tab bar. 0 outside the tabs or on desktop.
 */
export function useFloatingTabBarSpace() {
	const inTabs = useContext(BottomTabBarHeightContext) !== undefined;
	const { width } = useWindowDimensions();
	const insets = useSafeAreaInsets();
	if (!inTabs || width >= SIDEBAR_FROM) return 0;
	return FLOAT_HEIGHT + floatBottom(insets.bottom) + 16;
}
