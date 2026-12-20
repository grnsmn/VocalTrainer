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

export default function ExerciseListScreen() {
	const { famiglia } = useLocalSearchParams<{ famiglia: string }>();
	const { family, loading } = useFamily(famiglia);
	const completed = useProgress(s => s.completed);

	if (loading) return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
	if (!family) {
		return (
			<Screen>
				<Header title="Categoria non trovata" fallback="/respira" />
			</Screen>
		);
	}

	const done = family.exercises.filter(e => completed.includes(e.id)).length;
	const next = family.exercises.find(e => !completed.includes(e.id)) ?? family.exercises[0];
	const open = (id: string) =>
		router.push({ pathname: '/allenamento/[famiglia]/[id]', params: { famiglia: family.id, id } });

	return (
		<Screen>
			<Header eyebrow="Respirazione" title={family.id} fallback="/respira" />
			<View className="gap-2">
				<Txt variant="caption">{done} di {family.exercises.length} completati</Txt>
				<ProgressSegments total={family.exercises.length} current={done} />
			</View>
			{next && <PrimaryButton label="Allena in sequenza" icon={Play} onPress={() => open(next.id)} />}
			<View className="gap-2">
				{family.exercises.map(e => {
					const isDone = completed.includes(e.id);
					const isNext = e.id === next?.id && !isDone;
					const meta = isUntimed(e)
						? 'Senza metronomo'
						: e.cycles.length > 1
							? `${e.cycles.length} cicli · ${countBeats(e)} tempi`
							: `${countSteps(e)} passi · ${countBeats(e)} tempi`;
					return (
						<ListRow
							key={e.id}
							title={e.name}
							subtitle={[meta, e.description].filter(Boolean).join(' · ')}
							highlighted={isNext}
							leading={
								<View className={`w-11 h-11 rounded-full items-center justify-center ${isDone ? 'bg-foreground' : isNext ? 'bg-primary' : 'bg-secondary'}`}>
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
