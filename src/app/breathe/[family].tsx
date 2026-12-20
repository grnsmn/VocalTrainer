import { router, useLocalSearchParams } from 'expo-router';
import { Check, Play } from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';

import { PrimaryButton } from '@/components/Buttons';
import { Header } from '@/components/Header';
import { ProgressSegments } from '@/components/ProgressSegments';
import { Screen } from '@/components/Screen';
import { ListRow } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { useFamily } from '@/features/breathing/api';
import { countBeats, countSteps, isUntimed } from '@/features/breathing/engine';
import { useProgress } from '@/features/progress/store';
import { colors } from '@/theme/colors';
import { useI18n } from '@/i18n';

export default function ExerciseListScreen() {
	const { t } = useI18n();
	const { family: familyId } = useLocalSearchParams<{ family: string }>();
	const { family, loading } = useFamily(familyId);
	const completed = useProgress(s => s.completed);

	if (loading) return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
	if (!family) {
		return (
			<Screen>
				<Header title={t('breathe.categoryNotFound')} fallback="/breathe" />
			</Screen>
		);
	}

	const done = family.exercises.filter(e => completed.includes(e.id)).length;
	const next = family.exercises.find(e => !completed.includes(e.id)) ?? family.exercises[0];
	const open = (id: string) =>
		router.push({ pathname: '/training/[family]/[id]', params: { family: family.id, id } });

	return (
		<Screen>
			<Header eyebrow={t('breathe.breathing')} title={family.id} fallback="/breathe" />
			<View className="gap-2">
				<Txt variant="caption">{t('breathe.completedCount', { done, total: family.exercises.length })}</Txt>
				<ProgressSegments total={family.exercises.length} current={done} />
			</View>
			{next && <PrimaryButton label={t('breathe.trainInSequence')} icon={Play} onPress={() => open(next.id)} />}
			<View className="gap-2">
				{family.exercises.map(e => {
					const isDone = completed.includes(e.id);
					const isNext = e.id === next?.id && !isDone;
					const meta = isUntimed(e)
						? t('breathe.untimed')
						: e.cycles.length > 1
							? t('breathe.cyclesBeats', { cycles: e.cycles.length, beats: countBeats(e) })
							: t('breathe.stepsBeats', { steps: countSteps(e), beats: countBeats(e) });
					return (
						<ListRow
							key={e.id}
							title={e.name}
							subtitle={[meta, e.description].filter(Boolean).join(' · ')}
							highlighted={isNext}
							leading={
								<View className={`w-11 h-11 rounded-full items-center justify-center ${isDone ? 'bg-success' : isNext ? 'bg-primary' : 'bg-secondary'}`}>
									{isDone ? (
										<Check size={22} color={colors.background} strokeWidth={2.4} />
									) : (
										<Txt className={`font-heading text-base ${isNext ? 'text-primary-foreground' : ''}`}>
											{e.name.replace(/^Esercizio\s*/i, '')}
										</Txt>
									)}
								</View>
							}
							onPress={() => open(e.id)}
						/>
					);
				})}
			</View>
		</Screen>
	);
}
