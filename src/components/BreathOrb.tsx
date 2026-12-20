import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
	Easing,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme/colors';

import { Txt } from './Txt';

/** Cerchio del respiro: si espande quando inspiri, si contrae quando espiri. */
export function BreathOrb({
	scale,
	durationMs,
	label,
	sub,
	size = 260,
}: {
	scale: number;
	durationMs: number;
	label: string;
	sub: string;
	size?: number;
}) {
	const reduced = useReducedMotion();
	const s = useSharedValue(scale);
	useEffect(() => {
		s.value = reduced
			? scale
			: withTiming(scale, { duration: durationMs, easing: Easing.inOut(Easing.quad) });
	}, [scale, durationMs, reduced, s]);
	const animated = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));

	// Cerchio e testo occupano entrambi tutto il quadrato e si centrano da soli:
	// così restano allineati su iOS, Android e web, qualunque sia la scala.
	return (
		<View style={{ width: size, height: size }}>
			<Animated.View
				style={[
					StyleSheet.absoluteFill,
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
			<View style={[StyleSheet.absoluteFill, styles.center]} accessibilityLiveRegion="polite">
				<Txt className="font-heading-bold text-[28px] leading-[32px] text-primary-foreground text-center">
					{label}
				</Txt>
				<Txt className="font-body-semibold text-sm text-primary-foreground text-center">{sub}</Txt>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	center: { alignItems: 'center', justifyContent: 'center' },
});
