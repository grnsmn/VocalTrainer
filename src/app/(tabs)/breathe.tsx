import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { ListRow } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { useFamilies } from '@/features/breathing/api';
import { breathingIcon } from '@/features/breathing/icons';
import { colors } from '@/theme/colors';
import { useI18n } from '@/i18n';

export default function BreatheScreen() {
	const { t } = useI18n();
	const { families, loading, error } = useFamilies();
	return (
		<Screen>
			<View>
				<Txt variant="caption" className="text-sm">{t('breathe.subtitle')}</Txt>
				<Txt variant="title" className="mt-1">{t('breathe.title')}</Txt>
			</View>
			{loading && <ActivityIndicator color={colors.primary} className="mt-8" />}
			{error && <Txt className="font-body text-destructive">{t('breathe.loadError')} {error}</Txt>}
			<View className="gap-2">
				{families.map(f => (
					<ListRow
						key={f.id}
						icon={breathingIcon(f.id)}
						title={f.id}
						subtitle={t(f.exercises.length === 1 ? 'home.exercise' : 'home.exercises', { count: f.exercises.length })}
						onPress={() => router.push({ pathname: '/breathe/[family]', params: { family: f.id } })}
					/>
				))}
			</View>
		</Screen>
	);
}
