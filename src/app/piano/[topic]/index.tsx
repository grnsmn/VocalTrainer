import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Header } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { ListRow } from '@/components/Tile';
import { type CatalogType, isTopicId, typesOf } from '@/features/piano/catalog';
import { exercisesOf } from '@/features/piano/exercises';
import { ALL_MELODIES } from '@/features/piano/personalMelodies';
import { useI18n } from '@/i18n';

export default function TopicScreen() {
	const { t } = useI18n();
	const { topic } = useLocalSearchParams<{ topic: string }>();

	if (!isTopicId(topic)) {
		return (
			<Screen edges={['top', 'bottom']}>
				<Header title={t('piano.notFound')} fallback="/piano" />
			</Screen>
		);
	}

	const contents = (type: CatalogType) => {
		const melodies = exercisesOf(type, ALL_MELODIES).length - 1;
		if (melodies === 0) return t('piano.pattern');
		if (melodies === 1) return t('piano.patternAndMelody');
		return t('piano.patternAndMelodies', { count: melodies });
	};

	return (
		<Screen edges={['top', 'bottom']}>
			<Header
				eyebrow={t('nav.piano')}
				title={t(`piano.topics.${topic}`)}
				fallback="/piano"
			/>
			<View className="gap-2">
				{typesOf(topic).map(type => (
					<ListRow
						key={type.id}
						title={t(`piano.types.${type.id}`)}
						subtitle={contents(type)}
						onPress={() =>
							router.push({
								pathname: '/piano/[topic]/[type]',
								params: { topic, type: type.id },
							})
						}
					/>
				))}
			</View>
		</Screen>
	);
}
