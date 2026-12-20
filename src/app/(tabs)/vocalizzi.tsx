import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { ListRow } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { vocalIcon } from '@/features/breathing/icons';
import { vocalCategories } from '@/features/vocal/api';

export default function VocalizziScreen() {
	return (
		<Screen>
			<View>
				<Txt variant="caption" className="text-sm">Allenati con le tracce guida</Txt>
				<Txt variant="title" className="mt-1">Vocalizzi</Txt>
			</View>
			<View accessibilityRole="tablist" className="flex-row h-12 rounded-3xl border border-border bg-card p-1">
				<Pressable accessibilityRole="tab" accessibilityState={{ selected: true }} className="flex-1 rounded-[20px] bg-secondary items-center justify-center">
					<Txt className="font-body-semibold text-sm">Voce maschile</Txt>
				</Pressable>
				<View
					accessibilityRole="tab"
					accessibilityState={{ disabled: true }}
					accessibilityLabel="Voce femminile, presto disponibile"
					className="flex-1 flex-row items-center justify-center gap-1.5"
				>
					<Txt className="font-body-medium text-sm text-muted-foreground">Voce femminile</Txt>
					<View className="border border-border rounded-lg px-1.5 py-0.5">
						<Txt className="font-body-semibold text-[10px] text-primary">PRESTO</Txt>
					</View>
				</View>
			</View>
			<View className="gap-2">
				{vocalCategories.map(c => (
					<ListRow
						key={c}
						icon={vocalIcon(c)}
						title={c}
						subtitle="Tracce guida · voce maschile"
						onPress={() => router.push({ pathname: '/vocalizzi/[categoria]', params: { categoria: c } })}
					/>
				))}
			</View>
		</Screen>
	);
}
