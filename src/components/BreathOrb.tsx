import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
	Easing,
	interpolateColor,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withTiming,
	type SharedValue,
} from 'react-native-reanimated';

import { colors } from '@/theme/colors';

import { Txt } from './Txt';

/** Gap between the orb and the ring of beat dots around it. */
const RING_GAP = 18;
const DOT = 12;
/** Orb text scales with the orb: label and sub line as fractions of its size. */
const LABEL_RATIO = 0.13;
const SUB_RATIO = 0.075;
/** Core color by tone; the order is the interpolation index. */
const TONES = ['breath', 'hold', 'countIn'] as const;
export type OrbTone = (typeof TONES)[number];
const TONE_COLORS = [colors.primary, colors.peach, colors.countIn];
/** Halo and filled core as fractions of the orb: a big core with thin auras around it. */
const HALO = 0.88;
const CORE = 0.76;

/**
 * Breath orb: expands while inhaling, contracts while exhaling, turns peach
 * while holding. Around it, one dot per beat of the current step fills up in time.
 */
export function BreathOrb({
	scale,
	durationMs,
	label,
	sub,
	tone = 'breath',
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
	/** Core color: breathing (light blue), hold (peach) or count-in (lilac) */
	tone?: OrbTone;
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
	const labelSize = Math.round(size * LABEL_RATIO);
	const subSize = Math.round(size * SUB_RATIO);
	const ink = TONE_COLORS[TONES.indexOf(tone)];
	const orbScale = useOrbScale(scale, durationMs);

	return (
		<Pressable
			disabled={!onPress}
			onPress={onPress}
			accessibilityRole={onPress ? 'button' : undefined}
			accessibilityLabel={onPress ? `${actionLabel ?? ''} ${label} ${sub}`.replace(/\s+/g, ' ').trim() : undefined}
			// Static style, not ({ pressed }) => …: on Android with NativeWind a function
			// style was ignored and the circle stayed 0×0 (invisible text).
			style={[{ width: box, height: box }, styles.center]}
			className="active:opacity-85"
		>
			{Array.from({ length: beats }, (_, i) => (
				<RingDot
					key={i}
					angle={-Math.PI / 2 + (i / beats) * Math.PI * 2}
					on={i <= beat}
					ink={ink}
					orbScale={orbScale}
					size={size}
					center={box / 2}
				/>
			))}
			<OrbCircle size={size} offset={(box - size) / 2} orbScale={orbScale} tone={tone} />
			{/* Text stays in normal flow, centered by the Pressable, with the animated
			    circle behind it: a second absolute layer above the circle was not drawn
			    on Android. Fixed color, independent of the theme. */}
			<Txt
				className="font-heading-bold text-center"
				style={{ color: colors.onPrimary, fontSize: labelSize, lineHeight: Math.round(labelSize * 1.15) }}
				pointerEvents="none"
			>
				{label}
			</Txt>
			<Txt
				className="font-body-semibold text-center mt-1.5"
				style={{ color: colors.onPrimary, fontSize: subSize, lineHeight: Math.round(subSize * 1.3) }}
				pointerEvents="none"
			>
				{sub}
			</Txt>
		</Pressable>
	);
}

/**
 * The orb's animated scale, shared by the circle and the beat dots so they move together.
 * Animates only toward a new target: a hold keeps the size the inhale reached.
 */
function useOrbScale(scale: number, durationMs: number) {
	const reduced = useReducedMotion();
	const s = useSharedValue(scale);
	useEffect(() => {
		if (reduced) s.value = scale;
		else s.value = withTiming(scale, { duration: durationMs, easing: Easing.inOut(Easing.quad) });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [scale, reduced]);
	return s;
}

/** One beat dot: stays at the same distance from the orb's edge while it grows and shrinks. */
const RingDot = memo(function RingDot({
	angle,
	on,
	ink,
	orbScale,
	size,
	center,
}: {
	angle: number;
	on: boolean;
	ink: string;
	orbScale: SharedValue<number>;
	size: number;
	center: number;
}) {
	const position = useAnimatedStyle(() => {
		const radius = (size * orbScale.value) / 2 + RING_GAP + DOT / 2;
		return { transform: [{ translateX: radius * Math.cos(angle) }, { translateY: radius * Math.sin(angle) }] };
	});
	return (
		<Animated.View
			pointerEvents="none"
			style={[
				{
					position: 'absolute',
					left: center - DOT / 2,
					top: center - DOT / 2,
					width: DOT,
					height: DOT,
					borderRadius: DOT / 2,
					borderWidth: 1.5,
					borderColor: on ? ink : colors.muted,
					backgroundColor: on ? ink : 'transparent',
				},
				position,
			]}
		/>
	);
});

/**
 * The animated circle, kept apart and memoized: the screen re-renders on every
 * beat, and on Android a re-render could briefly re-apply a stale scale to the
 * animated view, so during a hold the orb shrank and grew back. Here it only
 * re-renders when its tone or size change.
 */
const OrbCircle = memo(function OrbCircle({
	size,
	offset,
	orbScale,
	tone,
}: {
	size: number;
	offset: number;
	orbScale: SharedValue<number>;
	tone: OrbTone;
}) {
	const reduced = useReducedMotion();
	const toneIndex = TONES.indexOf(tone);
	const h = useSharedValue(toneIndex);
	useEffect(() => {
		h.value = reduced ? toneIndex : withTiming(toneIndex, { duration: 400 });
	}, [toneIndex, reduced, h]);
	const animated = useAnimatedStyle(() => ({ transform: [{ scale: orbScale.value }] }));
	const coreStyle = useAnimatedStyle(() => ({
		backgroundColor: interpolateColor(h.value, [0, 1, 2], TONE_COLORS),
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
					{ width: size * HALO, height: size * HALO, borderRadius: (size * HALO) / 2, backgroundColor: colors.card },
				]}
			>
				<Animated.View style={[{ width: size * CORE, height: size * CORE, borderRadius: (size * CORE) / 2 }, coreStyle]} />
			</View>
		</Animated.View>
	);
});

const styles = StyleSheet.create({
	center: { alignItems: 'center', justifyContent: 'center' },
});
