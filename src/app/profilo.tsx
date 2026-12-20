import Constants from 'expo-constants';
import { LogOut } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Header } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { logout, useAuth } from '@/features/auth/store';
import { colors } from '@/theme/colors';

function Row({ label, sub, value, last }: { label: string; sub?: string; value: string; last?: boolean }) {
	return (
		<View className={`flex-row items-center gap-3 min-h-14 px-4 py-2 ${last ? '' : 'border-b border-border'}`}>
			<View className="flex-1">
				<Txt className="font-body-medium text-[15px]">{label}</Txt>
				{sub ? <Txt variant="caption" className="text-xs">{sub}</Txt> : null}
			</View>
			<Txt className="font-body-semibold text-sm">{value}</Txt>
		</View>
	);
}

export default function ProfileScreen() {
	const user = useAuth(s => s.user);
	const name = user?.email?.split('@')[0] ?? '';
	return (
		<Screen edges={['top', 'bottom']}>
			<Header title="Profilo" />
			<View className="flex-row items-center gap-3.5">
				<View className="w-[60px] h-[60px] rounded-full bg-secondary border border-border items-center justify-center">
					<Txt className="font-heading text-2xl">{name.charAt(0).toUpperCase()}</Txt>
				</View>
				<View>
					<Txt className="font-heading text-lg">{name}</Txt>
					<Txt variant="caption">{user?.email}</Txt>
				</View>
			</View>
			<View>
				<Txt variant="eyebrow" className="text-muted-foreground mb-2 ml-1">Allenamento</Txt>
				<View className="bg-card border border-border rounded-[20px] overflow-hidden">
					<Row label="Voce delle tracce" sub="La voce femminile arriverà presto" value="Maschile" />
					<Row label="Schermo sempre acceso" sub="Durante gli esercizi" value="Attivo" last />
				</View>
			</View>
			<View className="flex-1" />
			<Pressable
				onPress={() => logout()}
				accessibilityRole="button"
				className="h-[52px] rounded-full border border-primary flex-row items-center justify-center gap-2 active:opacity-80"
			>
				<LogOut size={20} color={colors.primary} />
				<Txt className="font-body-semibold text-[15px] text-primary">{"Esci dall'account"}</Txt>
			</Pressable>
			<Txt variant="caption" className="text-xs text-center">
				Vocal Trainer · versione {Constants.expoConfig?.version}
			</Txt>
		</Screen>
	);
}
