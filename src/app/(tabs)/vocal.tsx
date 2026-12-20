import { router } from 'expo-router';
import { View } from 'react-native';

import { Screen } from '@/components/Screen';
import { ListRow } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { vocalIcon } from '@/features/breathing/icons';
import { vocalCategories } from '@/features/vocal/api';

export default function VocalScreen() {
	return (
		<Screen>
			<View>
				<Txt variant="caption" className="text-sm">Allenati con le tracce guida</Txt>
				<Txt variant="title" className="mt-1">Vocalizzi</Txt>
			</View>
			<View className="gap-2">
				{vocalCategories.map(c => (
					<ListRow
						key={c}
						icon={vocalIcon(c)}
						title={c}
						subtitle="Tracce guida · voce maschile"
						onPress={() => router.push({ pathname: '/vocal/[category]', params: { category: c } })}
					/>
				))}
			</View>
		</Screen>
	);
}
