import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
	Easing,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme/colors';

import { Txt } from './Txt';

export function BreathOrb({
	scale,
	durationMs,
	label,
	sub,
	size = 260,
	onPress,
	actionLabel,
}: {
	scale: number;
	durationMs: number;
	label: string;
	sub: string;
	size?: number;
	onPress?: () => void;
	/** Screen reader label for the tap action (e.g. "Avvia") */
	actionLabel?: string;
}) {
	const reduced = useReducedMotion();
	const s = useSharedValue(scale);
	useEffect(() => {
		s.value = reduced
			? scale
			: withTiming(scale, { duration: durationMs, easing: Easing.inOut(Easing.quad) });
	}, [scale, durationMs, reduced, s]);
	const animated = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));

	// Circle and text both fill the square and center themselves, so they stay
	// aligned on iOS, Android and web at any scale.
	return (
		<Pressable
			disabled={!onPress}
			onPress={onPress}
			accessibilityRole={onPress ? 'button' : undefined}
			accessibilityLabel={onPress ? `${actionLabel ?? ''} ${label} ${sub}`.trim() : undefined}
			// Static style, not ({ pressed }) => …: on Android with NativeWind a function
			// style was ignored and the circle stayed 0×0 (invisible text).
			style={[{ width: size, height: size }, styles.center]}
			className="active:opacity-85"
		>
			<Animated.View
				style={[
					{ position: 'absolute', top: 0, left: 0, width: size, height: size },
					styles.center,
					{ borderRadius: size / 2, borderWidth: 1, borderColor: colors.border },
					animated,
				]}
			>
				<View
					style={[
						styles.center,
						{ width: size * 0.8, height: size * 0.8, borderRadius: size * 0.4, backgroundColor: colors.card },
					]}
				>
					<View
						style={{
							width: size * 0.6,
							height: size * 0.6,
							borderRadius: size * 0.3,
							backgroundColor: colors.primary,
						}}
					/>
				</View>
			</Animated.View>
			{/* Text stays in normal flow, centered by the Pressable, with the animated
			    circle behind it: a second absolute layer above the circle was not drawn
			    on Android. Fixed color, independent of the theme. */}
			<Txt
				className="font-heading-bold text-[28px] leading-[32px] text-center"
				style={{ color: colors.onPrimary }}
				pointerEvents="none"
			>
				{label}
			</Txt>
			<Txt className="font-body-semibold text-sm text-center" style={{ color: colors.onPrimary }} pointerEvents="none">
				{sub}
			</Txt>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	center: { alignItems: 'center', justifyContent: 'center' },
});
