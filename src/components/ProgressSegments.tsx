import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors } from '@/theme/colors';

/**
 * Segmented step bar: done (green, success), current, to do.
 * With `stepColors`, each step not yet done keeps its own color (e.g. its breathing phase)
 * and the current one fills with `color` over it; otherwise to-do steps are neutral.
 * With `progress`, the current segment fills up in time (0..1), animated over `durationMs`.
 */
export function ProgressSegments({
	total,
	current,
	progress,
	durationMs = 0,
	color = colors.primary,
	stepColors,
}: {
	total: number;
	current: number;
	progress?: number;
	durationMs?: number;
	color?: string;
	stepColors?: readonly string[];
}) {
	const trackColor = (i: number) => stepColors?.[i] ?? colors.border;
	return (
		<View className="flex-row gap-1" accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: current + 1 }}>
			{Array.from({ length: total }, (_, i) => {
				if (i < current) return <View key={i} className="flex-1 h-1.5 rounded-full bg-success" />;
				if (i === current && progress !== undefined)
					return <FillingSegment key={i} progress={progress} durationMs={durationMs} color={color} track={trackColor(i)} />;
				return (
					<View
						key={i}
						className="flex-1 h-1.5 rounded-full"
						style={{ backgroundColor: i === current ? color : trackColor(i) }}
					/>
				);
			})}
		</View>
	);
}

function FillingSegment({
	progress,
	durationMs,
	color,
	track,
}: {
	progress: number;
	durationMs: number;
	color: string;
	track: string;
}) {
	const reduced = useReducedMotion();
	const p = useSharedValue(0);
	useEffect(() => {
		// A new step starts from empty; within a step it eases forward beat by beat
		if (reduced || progress < p.value) p.value = progress;
		else p.value = withTiming(progress, { duration: durationMs, easing: Easing.linear });
	}, [progress, durationMs, reduced, p]);
	const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
	return (
		<View className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: track }}>
			<Animated.View style={[{ height: '100%', borderRadius: 999, backgroundColor: color }, fill]} />
		</View>
	);
}
