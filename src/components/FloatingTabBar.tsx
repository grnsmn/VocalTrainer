import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FLOAT_HEIGHT, FLOAT_MAX_WIDTH, FLOAT_MIN_SIDE, floatBottom } from '@/features/ui/tabBar';
import { colors } from '@/theme/colors';

/**
 * Custom floating tab bar for phones: the default one measured icon and label
 * differently on web and Android (clipped text, uneven spacing). Here each item
 * is a centered column with a fixed height.
 */
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
	const { width } = useWindowDimensions();
	const insets = useSafeAreaInsets();
	const side = Math.max(FLOAT_MIN_SIDE, (width - FLOAT_MAX_WIDTH) / 2);

	return (
		<View
			pointerEvents="box-none"
			style={{ position: 'absolute', left: side, right: side, bottom: floatBottom(insets.bottom) }}
		>
			<View
				accessibilityRole="tablist"
				style={{
					height: FLOAT_HEIGHT,
					flexDirection: 'row',
					alignItems: 'center',
					paddingHorizontal: 6,
					borderRadius: FLOAT_HEIGHT / 2,
					backgroundColor: colors.secondary,
					borderWidth: 1,
					borderColor: colors.border,
					elevation: 12,
					shadowColor: '#000',
					shadowOpacity: 0.5,
					shadowRadius: 20,
					shadowOffset: { width: 0, height: 10 },
				}}
			>
				{state.routes.map((route, index) => {
					const { options } = descriptors[route.key];
					const focused = state.index === index;
					const color = focused ? colors.primary : colors.muted;
					const label = typeof options.title === 'string' ? options.title : route.name;

					const onPress = () => {
						const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
						if (!focused && !event.defaultPrevented) navigateToTab(route.key);
					};

					return (
						<Pressable
							key={route.key}
							accessibilityRole="tab"
							accessibilityState={{ selected: focused }}
							accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
							onPress={onPress}
							onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
							style={{ flex: 1, height: FLOAT_HEIGHT - 12, alignItems: 'center', justifyContent: 'center', gap: 3 }}
						>
							{options.tabBarIcon?.({ focused, color, size: 20 })}
							<Text
								numberOfLines={1}
								style={{ color, fontFamily: focused ? 'Inter_600SemiBold' : 'Inter_500Medium', fontSize: 11, lineHeight: 13 }}
							>
								{label}
							</Text>
						</Pressable>
					);
				})}
			</View>
		</View>
	);
}
