import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors } from '@/theme/colors';

/**
 * Segmented step bar: done (green, success), current, to do (outlined).
 * With `progress`, the current segment fills up in time (0..1), animated over `durationMs`.
 */
export function ProgressSegments({
	total,
	current,
	progress,
	durationMs = 0,
	color = colors.primary,
}: {
	total: number;
	current: number;
	progress?: number;
	durationMs?: number;
	color?: string;
}) {
	return (
		<View className="flex-row gap-1" accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: current + 1 }}>
			{Array.from({ length: total }, (_, i) =>
				i === current && progress !== undefined ? (
					<FillingSegment key={i} progress={progress} durationMs={durationMs} color={color} />
				) : (
					<View
						key={i}
						className={`flex-1 h-1.5 rounded-full ${i < current ? 'bg-success' : i === current ? 'bg-primary' : 'bg-border'}`}
					/>
				),
			)}
		</View>
	);
}

function FillingSegment({ progress, durationMs, color }: { progress: number; durationMs: number; color: string }) {
	const reduced = useReducedMotion();
	const p = useSharedValue(0);
	useEffect(() => {
		// A new step starts from empty; within a step it eases forward beat by beat
		if (reduced || progress < p.value) p.value = progress;
		else p.value = withTiming(progress, { duration: durationMs, easing: Easing.linear });
	}, [progress, durationMs, reduced, p]);
	const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
	return (
		<View className="flex-1 h-1.5 rounded-full bg-border overflow-hidden">
			<Animated.View style={[{ height: '100%', borderRadius: 999, backgroundColor: color }, fill]} />
		</View>
	);
}
