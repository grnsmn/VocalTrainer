import { router } from 'expo-router';
import { Flame, KeyboardMusic, Play } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { ListRow, Tile } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { useAuth } from '@/features/auth/store';
import { useFamilies } from '@/features/breathing/api';
import { breathingIcon, vocalIcon } from '@/features/breathing/icons';
import { dayOf, streak } from '@/features/progress/days';
import { useProgress } from '@/features/progress/store';
import { vocalCategories } from '@/features/vocal/api';
import { colors } from '@/theme/colors';
import { useI18n } from '@/i18n';

function greeting(goodMorning: string, goodAfternoon: string, goodEvening: string) {
	const h = new Date().getHours();
	return h < 13 ? goodMorning : h < 18 ? goodAfternoon : goodEvening;
}

function Section({ title, sub, onAll, children }: { title: string; sub: string; onAll: () => void; children: React.ReactNode }) {
	const { t } = useI18n();
	return (
		<View className="gap-2.5">
			<View className="flex-row items-baseline justify-between">
				<Txt variant="heading">
					{title} <Txt variant="caption" className="text-xs">{sub}</Txt>
				</Txt>
				<Pressable onPress={onAll} accessibilityRole="link" hitSlop={8}>
					<Txt className="font-body-medium text-sm text-primary">{t('home.seeAll')}</Txt>
				</Pressable>
			</View>
			<ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="px-5 gap-3">
				{children}
			</ScrollView>
		</View>
	);
}

export default function HomeScreen() {
	const { t } = useI18n();
	const user = useAuth(s => s.user);
	const { families } = useFamilies();
	const { days, last } = useProgress();
	const name = user?.email?.split('@')[0] ?? '';
	const initial = name.charAt(0).toUpperCase() || 'V';
	const daySet = new Set(days);
	const week = Array.from({ length: 7 }, (_, i) => {
		const d = new Date();
		d.setDate(d.getDate() - (6 - i));
		return { letter: new Intl.DateTimeFormat(undefined, { weekday: 'narrow' }).format(d).slice(0, 1), done: daySet.has(dayOf(d)) };
	});
	const count = streak(days);

	const firstFamily = families[0];
	const continueTarget = last ?? (firstFamily?.exercises[0]
		? { kind: 'breathing' as const, familyId: firstFamily.id, exerciseId: firstFamily.exercises[0].id, title: firstFamily.exercises[0].name, subtitle: firstFamily.id }
		: null);

	const openContinue = () => {
		if (!continueTarget) return;
		if (continueTarget.kind === 'breathing') {
			router.push({ pathname: '/training/[family]/[id]', params: { family: continueTarget.familyId, id: continueTarget.exerciseId } });
		} else {
			router.push({ pathname: '/vocal/[category]', params: { category: continueTarget.category } });
		}
	};

	return (
		<Screen>
			<View className="flex-row items-center justify-between gap-3">
				<View className="flex-1">
					<Txt variant="caption" className="text-sm">
						{greeting(t('home.goodMorning'), t('home.goodAfternoon'), t('home.goodEvening'))}{name ? `, ${name}` : ''}
					</Txt>
					<Txt variant="title" className="mt-1">{t('home.title')}</Txt>
				</View>
				<Pressable
					onPress={() => router.push('/profile')}
					accessibilityRole="button"
					accessibilityLabel={t('home.profile')}
					className="w-11 h-11 rounded-full bg-secondary border border-border items-center justify-center"
				>
					<Txt className="font-heading text-[17px]">{initial}</Txt>
				</Pressable>
			</View>

			<View className="bg-card rounded-[20px] p-4 gap-3">
				<View className="flex-row items-center gap-2">
					<Flame size={20} color={colors.primary} />
					<Txt className="font-heading text-base">
						{count === 0 ? t('home.startStreak') : count === 1 ? t('home.oneDayStreak') : t('home.daysStreak', { count })}
					</Txt>
				</View>
				<View className="flex-row gap-1.5">
					{week.map((d, i) => (
						<View
							key={i}
							className={`w-[30px] h-[30px] rounded-full items-center justify-center border ${d.done ? 'bg-primary border-primary' : 'border-border'}`}
						>
							<Txt className={`font-body-semibold text-[11px] ${d.done ? 'text-primary-foreground' : 'text-muted-foreground'}`}>{d.letter}</Txt>
						</View>
					))}
				</View>
			</View>

			{continueTarget && (
				<Pressable
					onPress={openContinue}
					accessibilityRole="button"
					className="flex-row items-center justify-between gap-3 bg-primary rounded-3xl py-4 pl-5 pr-4 active:opacity-90"
				>
					<View className="flex-1">
						<Txt variant="eyebrow" className="text-primary-foreground">{last ? t('home.continue') : t('home.startExercise')}</Txt>
						<Txt className="font-heading text-xl text-primary-foreground mt-1">{continueTarget.title}</Txt>
						<Txt className="font-body text-[13px] text-primary-foreground">{continueTarget.subtitle}</Txt>
					</View>
					<View className="w-[52px] h-[52px] rounded-full bg-background items-center justify-center">
						<Play size={22} color={colors.primary} fill={colors.primary} />
					</View>
				</Pressable>
			)}

			<Section title={t('home.breathing')} sub={t('home.categories', { count: families.length })} onAll={() => router.push('/breathe')}>
				{families.map(f => (
					<Tile
						key={f.id}
						icon={breathingIcon(f.id)}
						title={f.id}
						meta={t(f.exercises.length === 1 ? 'home.exercise' : 'home.exercises', { count: f.exercises.length })}
						onPress={() => router.push({ pathname: '/breathe/[family]', params: { family: f.id } })}
					/>
				))}
			</Section>

			<Section title={t('home.vocal')} sub={t('home.maleVoice')} onAll={() => router.push('/vocal')}>
				{vocalCategories.map(c => (
					<Tile
						key={c}
						icon={vocalIcon(c)}
						title={c}
						onPress={() => router.push({ pathname: '/vocal/[category]', params: { category: c } })}
					/>
				))}
			</Section>

			<ListRow
				icon={KeyboardMusic}
				title="Piano"
				subtitle={t('home.pianoSubtitle')}
				onPress={() => router.push('/piano')}
			/>
		</Screen>
	);
}
