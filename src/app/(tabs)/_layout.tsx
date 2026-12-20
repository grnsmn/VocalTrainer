import { Tabs } from 'expo-router';
import { BottomTabBar, type BottomTabBarProps } from 'expo-router/tabs';
import { AudioLines, House, KeyboardMusic, PanelLeftClose, PanelLeftOpen, Wind } from 'lucide-react-native';
import { Image, Pressable, useWindowDimensions, View } from 'react-native';

import { FloatingTabBar } from '@/components/FloatingTabBar';
import { Txt } from '@/components/Txt';
import { useUi } from '@/features/ui/store';
import { SIDEBAR_FROM } from '@/features/ui/tabBar';
import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

/** Below this width the sidebar starts collapsed (icons only), unless the user chose otherwise. */
const EXPANDED_FROM = 1200;
const WIDE = 248;
const NARROW = 76;

function Sidebar({ collapsed, onToggle, ...props }: BottomTabBarProps & { collapsed: boolean; onToggle: () => void }) {
	const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
	const { t } = useI18n();
	return (
		<View
			style={{
				width: collapsed ? NARROW : WIDE,
				overflow: 'hidden',
				backgroundColor: colors.card,
				borderRightWidth: 1,
				borderRightColor: colors.border,
			}}
		>
			<View
				style={{
					flexDirection: collapsed ? 'column' : 'row',
					alignItems: 'center',
					gap: 10,
					paddingTop: 20,
					paddingBottom: 12,
					paddingLeft: collapsed ? 0 : 20,
					paddingRight: collapsed ? 0 : 10,
				}}
			>
				<Image
					source={require('@/assets/splash.png')}
					accessibilityIgnoresInvertColors
					style={{ width: 36, height: 36, borderRadius: 18 }}
				/>
				{!collapsed && (
					<Txt className="font-heading text-base flex-1" numberOfLines={1}>
						Vocal Trainer
					</Txt>
				)}
				<Pressable
					onPress={onToggle}
					accessibilityRole="button"
					accessibilityLabel={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
					accessibilityState={{ expanded: !collapsed }}
					hitSlop={6}
					className="w-11 h-11 rounded-full items-center justify-center active:bg-secondary"
				>
					<Icon size={20} color={colors.muted} />
				</Pressable>
			</View>
			<BottomTabBar {...props} />
		</View>
	);
}

export default function TabsLayout() {
	const { width } = useWindowDimensions();
	const { t } = useI18n();
	const sidebar = width >= SIDEBAR_FROM;
	const choice = useUi(s => s.sidebarCollapsed);
	const setCollapsed = useUi(s => s.setSidebarCollapsed);
	const collapsed = choice ?? width < EXPANDED_FROM;
	const sidebarItem = collapsed
		? { borderRadius: 14, marginHorizontal: 14, marginVertical: 2, paddingHorizontal: 0, justifyContent: 'center' as const }
		: { borderRadius: 14, marginHorizontal: 12, marginVertical: 2 };

	return (
		<Tabs
			tabBar={props =>
				sidebar ? (
					<Sidebar {...props} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
				) : (
					<FloatingTabBar {...props} />
				)
			}
			screenOptions={{
				headerShown: false,
				tabBarPosition: sidebar ? 'left' : 'bottom',
				tabBarVariant: sidebar ? 'material' : 'uikit',
				tabBarLabelPosition: sidebar ? 'beside-icon' : 'below-icon',
				tabBarShowLabel: !(sidebar && collapsed),
				tabBarActiveTintColor: colors.primary,
				tabBarInactiveTintColor: colors.muted,
				tabBarActiveBackgroundColor: sidebar ? colors.secondary : undefined,
				tabBarStyle: sidebar
					? {
							// the default sidebar forces a min width and its own margins:
							// reset them and let the Sidebar container decide the width
							backgroundColor: colors.card,
							borderRightWidth: 0,
							width: '100%',
							minWidth: 0,
							paddingStart: 0,
							paddingEnd: 0,
							paddingTop: 4,
							flex: 1,
						}
					: undefined, // on phones FloatingTabBar renders it
				tabBarItemStyle: sidebar ? sidebarItem : undefined,
				tabBarLabelStyle: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
				// on phones content scrolls under the floating bar; Screen adds the bottom
				// space (useFloatingTabBarSpace) so the last item stays visible
				sceneStyle: { backgroundColor: colors.background },
			}}
		>
			<Tabs.Screen
				name="index"
				options={{ title: t('nav.today'), tabBarAccessibilityLabel: t('nav.today'), tabBarIcon: ({ color }) => <House color={color} size={sidebar ? 22 : 20} /> }}
			/>
			<Tabs.Screen
				name="breathe"
				options={{ title: t('nav.breathe'), tabBarAccessibilityLabel: t('nav.breathe'), tabBarIcon: ({ color }) => <Wind color={color} size={sidebar ? 22 : 20} /> }}
			/>
			<Tabs.Screen
				name="vocal"
				options={{
					title: t('nav.vocal'),
					tabBarAccessibilityLabel: t('nav.vocal'),
					tabBarIcon: ({ color }) => <AudioLines color={color} size={sidebar ? 22 : 20} />,
				}}
			/>
			<Tabs.Screen
				name="piano"
				options={{
					title: t('nav.piano'),
					tabBarAccessibilityLabel: t('nav.piano'),
					tabBarIcon: ({ color }) => <KeyboardMusic color={color} size={sidebar ? 22 : 20} />,
				}}
			/>
		</Tabs>
	);
}
