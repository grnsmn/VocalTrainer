import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
	Easing,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withTiming,
	type SharedValue,
} from 'react-native-reanimated';

import { colors } from '@/theme/colors';

import { Txt } from './Txt';

/** Orb text scales with the orb: label and sub line as fractions of its size. */
const LABEL_RATIO = 0.13;
const SUB_RATIO = 0.075;
/**
 * Beat dots under the label, as fractions of the orb: the row fits inside the
 * core even at its smallest (exhale) scale. Dots shrink to keep a step on one
 * row, down to DOT_MIN; longer steps wrap.
 */
const DOTS_WIDTH_RATIO = 0.44;
const DOT_RATIO = 0.045;
const DOT_MIN = 6;
const DOT_GAP_RATIO = 0.6;
export type OrbTone = 'breath' | 'hold' | 'countIn';
/**
 * Core color by tone. Applied at once, not animated: the phase changes on a
 * beat and the color must change with it (a fade lagged behind the beat).
 */
const TONE_COLORS: Readonly<Record<OrbTone, string>> = {
	breath: colors.primary,
	hold: colors.peach,
	countIn: colors.countIn,
};
/** Halo and filled core as fractions of the orb: a big core with thin auras around it. */
const HALO = 0.88;
const CORE = 0.76;

/**
 * Breath orb: expands while inhaling, contracts while exhaling, turns peach
 * while holding. Under the label, one dot per beat of the current step fills up in time.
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
	/** Beats in the current step: one dot each under the label, in place of `sub` (0 = show `sub`) */
	beats?: number;
	/** Current beat, 0-based; dots up to it are filled (-1 = none) */
	beat?: number;
	size?: number;
	onPress?: () => void;
	/** Screen reader label for the tap action (e.g. "Avvia") */
	actionLabel?: string;
}) {
	const labelSize = Math.round(size * LABEL_RATIO);
	const subSize = Math.round(size * SUB_RATIO);
	const orbScale = useOrbScale(scale, durationMs);

	return (
		<Pressable
			disabled={!onPress}
			onPress={onPress}
			accessibilityRole={onPress ? 'button' : undefined}
			accessibilityLabel={onPress ? `${actionLabel ?? ''} ${label} ${sub}`.replace(/\s+/g, ' ').trim() : undefined}
			// Static style, not ({ pressed }) => …: on Android with NativeWind a function
			// style was ignored and the circle stayed 0×0 (invisible text).
			style={[{ width: size, height: size }, styles.center]}
			className="active:opacity-85"
		>
			<OrbCircle size={size} orbScale={orbScale} tone={tone} />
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
			{beats > 0 ? (
				<BeatDots beats={beats} beat={beat} size={size} />
			) : (
				<Txt
					className="font-body-semibold text-center mt-1.5"
					style={{ color: colors.onPrimary, fontSize: subSize, lineHeight: Math.round(subSize * 1.3) }}
					pointerEvents="none"
				>
					{sub}
				</Txt>
			)}
		</Pressable>
	);
}

/**
 * The orb's animated scale.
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

/** One dot per beat of the step, in a row under the label; dots up to `beat` are filled. */
function BeatDots({ beats, beat, size }: { beats: number; beat: number; size: number }) {
	const rowWidth = size * DOTS_WIDTH_RATIO;
	const dot = Math.max(DOT_MIN, Math.min(size * DOT_RATIO, rowWidth / (beats * (1 + DOT_GAP_RATIO))));
	const gap = dot * DOT_GAP_RATIO;
	return (
		<View
			pointerEvents="none"
			importantForAccessibility="no-hide-descendants"
			accessibilityElementsHidden
			style={[styles.dots, { maxWidth: rowWidth, gap, marginTop: dot }]}
		>
			{Array.from({ length: beats }, (_, i) => (
				<View
					key={i}
					style={{
						width: dot,
						height: dot,
						borderRadius: dot / 2,
						borderWidth: 1.5,
						borderColor: colors.onPrimary,
						backgroundColor: i <= beat ? colors.onPrimary : 'transparent',
					}}
				/>
			))}
		</View>
	);
}

/**
 * The animated circle, kept apart and memoized: the screen re-renders on every
 * beat, and on Android a re-render could briefly re-apply a stale scale to the
 * animated view, so during a hold the orb shrank and grew back. Here it only
 * re-renders when its tone or size change.
 */
const OrbCircle = memo(function OrbCircle({
	size,
	orbScale,
	tone,
}: {
	size: number;
	orbScale: SharedValue<number>;
	tone: OrbTone;
}) {
	const animated = useAnimatedStyle(() => ({ transform: [{ scale: orbScale.value }] }));
	return (
		<Animated.View
			pointerEvents="none"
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
					{ width: size * HALO, height: size * HALO, borderRadius: (size * HALO) / 2, backgroundColor: colors.card },
				]}
			>
				<View
					style={{
						width: size * CORE,
						height: size * CORE,
						borderRadius: (size * CORE) / 2,
						backgroundColor: TONE_COLORS[tone],
					}}
				/>
			</View>
		</Animated.View>
	);
});

const styles = StyleSheet.create({
	center: { alignItems: 'center', justifyContent: 'center' },
	dots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
});
