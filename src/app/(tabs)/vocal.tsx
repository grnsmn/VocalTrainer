import { router } from 'expo-router';
import { View } from 'react-native';

import { Screen } from '@/components/Screen';
import { ListRow } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { vocalIcon } from '@/features/breathing/icons';
import { vocalCategories } from '@/features/vocal/api';
import { useI18n } from '@/i18n';

export default function VocalScreen() {
	const { t } = useI18n();
	return (
		<Screen>
			<View>
				<Txt variant="caption" className="text-sm">{t('vocal.subtitle')}</Txt>
				<Txt variant="title" className="mt-1">{t('vocal.title')}</Txt>
			</View>
			<View className="gap-2">
				{vocalCategories.map(c => (
					<ListRow
						key={c}
						icon={vocalIcon(c)}
						title={c}
						subtitle={t('vocal.guideTracks')}
						onPress={() => router.push({ pathname: '/vocal/[category]', params: { category: c } })}
					/>
				))}
			</View>
		</Screen>
	);
}
