import { Tabs } from 'expo-router';
import { AudioLines, House, KeyboardMusic, Wind } from 'lucide-react-native';

import { colors } from '@/theme/colors';

export default function TabsLayout() {
	return (
		<Tabs
			screenOptions={{
				headerShown: false,
				tabBarActiveTintColor: colors.primary,
				tabBarInactiveTintColor: colors.muted,
				tabBarStyle: {
					backgroundColor: colors.card,
					borderTopColor: colors.border,
					height: 72,
					paddingTop: 8,
				},
				tabBarLabelStyle: { fontFamily: 'Inter_500Medium', fontSize: 11 },
				sceneStyle: { backgroundColor: colors.background },
			}}
		>
			<Tabs.Screen
				name="index"
				options={{ title: 'Oggi', tabBarIcon: ({ color }) => <House color={color} size={22} /> }}
			/>
			<Tabs.Screen
				name="respira"
				options={{ title: 'Respira', tabBarIcon: ({ color }) => <Wind color={color} size={22} /> }}
			/>
			<Tabs.Screen
				name="vocalizzi"
				options={{
					title: 'Vocalizzi',
					tabBarIcon: ({ color }) => <AudioLines color={color} size={22} />,
				}}
			/>
			<Tabs.Screen
				name="piano"
				options={{
					title: 'Piano',
					tabBarIcon: ({ color }) => <KeyboardMusic color={color} size={22} />,
				}}
			/>
		</Tabs>
	);
}
