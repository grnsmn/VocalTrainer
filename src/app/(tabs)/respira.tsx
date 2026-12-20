import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { ListRow } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { useFamilies } from '@/features/breathing/api';
import { breathingIcon } from '@/features/breathing/icons';
import { colors } from '@/theme/colors';

export default function RespiraScreen() {
	const { families, loading, error } = useFamilies();
	return (
		<Screen>
			<View>
				<Txt variant="caption" className="text-sm">Esercizi guidati con metronomo</Txt>
				<Txt variant="title" className="mt-1">Respirazione</Txt>
			</View>
			{loading && <ActivityIndicator color={colors.primary} className="mt-8" />}
			{error && <Txt className="font-body text-destructive">Non riesco a caricare gli esercizi. {error}</Txt>}
			<View className="gap-2">
				{families.map(f => (
					<ListRow
						key={f.id}
						icon={breathingIcon(f.id)}
						title={f.id}
						subtitle={`${f.exercises.length} esercizi`}
						onPress={() => router.push({ pathname: '/respira/[famiglia]', params: { famiglia: f.id } })}
					/>
				))}
			</View>
		</Screen>
	);
}
