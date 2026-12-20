import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
	Easing,
	interpolateColor,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme/colors';

import { Txt } from './Txt';

/** Gap between the orb and the ring of beat dots around it. */
const RING_GAP = 18;
const DOT = 12;

/**
 * Breath orb: expands while inhaling, contracts while exhaling, turns peach
 * while holding. Around it, one dot per beat of the current step fills up in time.
 */
export function BreathOrb({
	scale,
	durationMs,
	label,
	sub,
	focus,
	hold = false,
	beats = 0,
	beat = -1,
	size = 250,
	onPress,
	actionLabel,
}: {
	scale: number;
	durationMs: number;
	label: string;
	sub: string;
	/** What to focus on during this beat (e.g. "Pancia"), shown inside the orb */
	focus?: string;
	/** Breath hold: the core turns peach */
	hold?: boolean;
	/** Beats in the current step: one dot each around the orb (0 = no ring) */
	beats?: number;
	/** Current beat, 0-based; dots up to it are filled (-1 = none) */
	beat?: number;
	size?: number;
	onPress?: () => void;
	/** Screen reader label for the tap action (e.g. "Avvia") */
	actionLabel?: string;
}) {
	const box = size + 2 * (RING_GAP + DOT);
	const ink = hold ? colors.peach : colors.primary;
	const radius = size / 2 + RING_GAP + DOT / 2;
	const dots = Array.from({ length: beats }, (_, i) => {
		const a = -Math.PI / 2 + (i / beats) * Math.PI * 2;
		return { x: box / 2 + radius * Math.cos(a) - DOT / 2, y: box / 2 + radius * Math.sin(a) - DOT / 2, on: i <= beat };
	});

	return (
		<Pressable
			disabled={!onPress}
			onPress={onPress}
			accessibilityRole={onPress ? 'button' : undefined}
			accessibilityLabel={onPress ? `${actionLabel ?? ''} ${label} ${focus ?? ''} ${sub}`.replace(/\s+/g, ' ').trim() : undefined}
			// Static style, not ({ pressed }) => …: on Android with NativeWind a function
			// style was ignored and the circle stayed 0×0 (invisible text).
			style={[{ width: box, height: box }, styles.center]}
			className="active:opacity-85"
		>
			{dots.map((d, i) => (
				<View
					key={i}
					pointerEvents="none"
					style={{
						position: 'absolute',
						left: d.x,
						top: d.y,
						width: DOT,
						height: DOT,
						borderRadius: DOT / 2,
						borderWidth: 1.5,
						borderColor: d.on ? ink : colors.muted,
						backgroundColor: d.on ? ink : 'transparent',
					}}
				/>
			))}
			<OrbCircle size={size} offset={(box - size) / 2} scale={scale} durationMs={durationMs} hold={hold} />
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
			{focus ? (
				<Txt className="font-heading text-[17px] leading-[21px] text-center" style={{ color: colors.onPrimary }} pointerEvents="none">
					{focus}
				</Txt>
			) : null}
			<Txt className="font-body-semibold text-sm text-center" style={{ color: colors.onPrimary }} pointerEvents="none">
				{sub}
			</Txt>
		</Pressable>
	);
}

/**
 * The animated circle, kept apart and memoized: the screen re-renders on every
 * beat, and on Android a re-render could briefly re-apply a stale scale to the
 * animated view, so during a hold the orb shrank and grew back. Here it only
 * re-renders when its target scale, duration or hold actually change.
 */
const OrbCircle = memo(function OrbCircle({
	size,
	offset,
	scale,
	durationMs,
	hold,
}: {
	size: number;
	offset: number;
	scale: number;
	durationMs: number;
	hold: boolean;
}) {
	const reduced = useReducedMotion();
	const s = useSharedValue(scale);
	const h = useSharedValue(hold ? 1 : 0);
	useEffect(() => {
		// Animate only toward a new target: a hold keeps the size the inhale reached.
		if (reduced) s.value = scale;
		else s.value = withTiming(scale, { duration: durationMs, easing: Easing.inOut(Easing.quad) });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [scale, reduced]);
	useEffect(() => {
		h.value = reduced ? (hold ? 1 : 0) : withTiming(hold ? 1 : 0, { duration: 400 });
	}, [hold, reduced, h]);
	const animated = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
	const coreStyle = useAnimatedStyle(() => ({
		backgroundColor: interpolateColor(h.value, [0, 1], [colors.primary, colors.peach]),
	}));
	return (
		<Animated.View
			pointerEvents="none"
			style={[
				{ position: 'absolute', top: offset, left: offset, width: size, height: size },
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
				<Animated.View style={[{ width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3 }, coreStyle]} />
			</View>
		</Animated.View>
	);
});

const styles = StyleSheet.create({
	center: { alignItems: 'center', justifyContent: 'center' },
});
