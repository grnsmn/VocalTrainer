import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight, Check, X } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconButton, SecondaryButton } from '@/components/Buttons';
import { Txt } from '@/components/Txt';
import { useFamily } from '@/features/breathing/api';
import { countSteps } from '@/features/breathing/engine';
import { streak, useProgress } from '@/features/progress/store';
import { colors } from '@/theme/colors';
import { useI18n } from '@/i18n';

function Stat({ value, label }: { value: string; label: string }) {
	return (
		<View className="flex-1 bg-card border border-border rounded-[20px] py-3.5 px-2 items-center">
			<Txt className="font-heading text-2xl">{value}</Txt>
			<Txt variant="caption" className="text-xs mt-0.5">{label}</Txt>
		</View>
	);
}

export default function CompletedScreen() {
	const { t } = useI18n();
	const { family: familyId, id } = useLocalSearchParams<{ family: string; id: string }>();
	const { family } = useFamily(familyId);
	const days = useProgress(s => s.days);
	const index = family?.exercises.findIndex(e => e.id === id) ?? -1;
	const exercise = family?.exercises[index];
	const next = family?.exercises[index + 1];
	const listPath = { pathname: '/breathe/[family]' as const, params: { family: familyId ?? '' } };

	const open = (exerciseId: string) =>
		router.replace({ pathname: '/training/[family]/[id]', params: { family: familyId ?? '', id: exerciseId } });

	return (
		<SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-background">
			<View className="flex-1 w-full max-w-[520px] self-center px-5 pt-4 pb-6">
				<View className="items-end">
					<IconButton icon={X} label={t('common.close')} onPress={() => router.replace(listPath)} />
				</View>
				<View className="flex-1 items-center justify-center">
					<View className="w-[220px] h-[220px] rounded-full border border-border items-center justify-center">
						<View className="w-[176px] h-[176px] rounded-full bg-card items-center justify-center">
							<View className="w-[124px] h-[124px] rounded-full bg-success items-center justify-center">
								<Check size={60} color={colors.onPrimary} strokeWidth={2} />
							</View>
						</View>
					</View>
				</View>
				<View className="items-center gap-2">
					<Txt className="font-heading text-[32px] leading-9 text-center">{t('completed.title')}</Txt>
					<Txt variant="caption" className="text-base text-center">
						{exercise ? `${exercise.name} · ${family?.id}` : t('completed.greatWork')}
					</Txt>
				</View>
				<View className="flex-row gap-2.5 mt-6">
					<Stat value={String(exercise ? countSteps(exercise) : '–')} label={t('completed.steps')} />
					<Stat value={String(exercise?.cycles.length ?? '–')} label={t('completed.cycles')} />
					<Stat value={String(streak(days))} label={t('completed.daysStreak')} />
				</View>
				<View className="gap-3 mt-6">
					{next ? (
						<Pressable
							accessibilityRole="button"
							onPress={() => open(next.id)}
							className="min-h-16 rounded-full bg-primary flex-row items-center px-6 active:opacity-90"
						>
							<View className="flex-1">
								<Txt variant="eyebrow" className="text-primary-foreground">{t('common.next')}</Txt>
								<Txt className="font-heading text-lg text-primary-foreground">{next.name}</Txt>
							</View>
							<ArrowRight size={24} color={colors.onPrimary} />
						</Pressable>
					) : (
						<Pressable
							accessibilityRole="button"
							onPress={() => router.replace(listPath)}
							className="h-[54px] rounded-full bg-primary items-center justify-center active:opacity-90"
						>
							<Txt className="font-body-semibold text-base text-primary-foreground">{t('completed.categoryCompleted')}</Txt>
						</Pressable>
					)}
					{exercise && <SecondaryButton label={t('completed.repeat')} onPress={() => open(exercise.id)} />}
				</View>
			</View>
		</SafeAreaView>
	);
}
