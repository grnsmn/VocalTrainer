import '../../globals.css';

import {
	Inter_400Regular,
	Inter_500Medium,
	Inter_600SemiBold,
	useFonts,
} from '@expo-google-fonts/inter';
import { Outfit_600SemiBold, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { startAuthListener, useAuth } from '@/features/auth/store';
import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

SplashScreen.preventAutoHideAsync();

const theme = {
	...DarkTheme,
	colors: {
		...DarkTheme.colors,
		background: colors.background,
		card: colors.card,
		border: colors.border,
		primary: colors.primary,
		text: colors.foreground,
	},
};

export default function RootLayout() {
	useI18n();
	const [fontsLoaded] = useFonts({
		Inter_400Regular,
		Inter_500Medium,
		Inter_600SemiBold,
		Outfit_600SemiBold,
		Outfit_700Bold,
	});
	const { user, ready } = useAuth();

	useEffect(startAuthListener, []);
	useEffect(() => {
		if (fontsLoaded && ready) SplashScreen.hideAsync();
	}, [fontsLoaded, ready]);

	if (!fontsLoaded || !ready) return null;

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<GluestackUIProvider mode="dark">
				<ThemeProvider value={theme}>
					<StatusBar style="light" />
					<Stack
						screenOptions={{
							headerShown: false,
							contentStyle: { backgroundColor: colors.background },
						}}
					>
						<Stack.Protected guard={!!user}>
							<Stack.Screen name="(tabs)" />
							<Stack.Screen name="breathe/[family]" />
							<Stack.Screen name="training/[family]/[id]" />
							<Stack.Screen name="completed" />
							<Stack.Screen name="vocal/[category]" />
							<Stack.Screen name="piano/[topic]/index" />
							<Stack.Screen name="piano/[topic]/[type]" />
							<Stack.Screen
								name="piano/help"
								options={{
									presentation: 'transparentModal',
									animation: 'none',
									contentStyle: { backgroundColor: 'transparent' },
								}}
							/>
							<Stack.Screen name="profile" />
						</Stack.Protected>
						<Stack.Protected guard={!user}>
							<Stack.Screen name="login" />
						</Stack.Protected>
					</Stack>
				</ThemeProvider>
			</GluestackUIProvider>
		</GestureHandlerRootView>
	);
}
