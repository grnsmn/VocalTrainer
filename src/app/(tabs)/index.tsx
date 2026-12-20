import { router } from 'expo-router';
import { Flame, KeyboardMusic, Play } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { ListRow, Tile } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { useAuth } from '@/features/auth/store';
import { useFamilies } from '@/features/breathing/api';
import { breathingIcon, vocalIcon } from '@/features/breathing/icons';
import { streak, today, useProgress } from '@/features/progress/store';
import { vocalCategories } from '@/features/vocal/api';
import { colors } from '@/theme/colors';

const DAY_LETTERS = ['D', 'L', 'M', 'M', 'G', 'V', 'S'];

function greeting() {
	const h = new Date().getHours();
	return h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera';
}

function Section({ title, sub, onAll, children }: { title: string; sub: string; onAll: () => void; children: React.ReactNode }) {
	return (
		<View className="gap-2.5">
			<View className="flex-row items-baseline justify-between">
				<Txt variant="heading">
					{title} <Txt variant="caption" className="text-xs">{sub}</Txt>
				</Txt>
				<Pressable onPress={onAll} accessibilityRole="link" hitSlop={8}>
					<Txt className="font-body-medium text-sm text-primary">Vedi tutto</Txt>
				</Pressable>
			</View>
			<ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="px-5 gap-3">
				{children}
			</ScrollView>
		</View>
	);
}

export default function HomeScreen() {
	const user = useAuth(s => s.user);
	const { families } = useFamilies();
	const { days, last } = useProgress();
	const name = user?.email?.split('@')[0] ?? '';
	const initial = name.charAt(0).toUpperCase() || 'V';
	const daySet = new Set(days);
	const week = Array.from({ length: 7 }, (_, i) => {
		const d = new Date();
		d.setDate(d.getDate() - (6 - i));
		return { letter: DAY_LETTERS[d.getDay()], done: daySet.has(today(d)) };
	});
	const count = streak(days);

	const firstFamily = families[0];
	const continueTarget = last ?? (firstFamily?.exercises[0]
		? { kind: 'breathing' as const, familyId: firstFamily.id, exerciseId: firstFamily.exercises[0].id, title: firstFamily.exercises[0].name, subtitle: firstFamily.id }
		: null);

	const openContinue = () => {
		if (!continueTarget) return;
		if (continueTarget.kind === 'breathing') {
			router.push({ pathname: '/allenamento/[famiglia]/[id]', params: { famiglia: continueTarget.familyId, id: continueTarget.exerciseId } });
		} else {
			router.push({ pathname: '/vocalizzi/[categoria]', params: { categoria: continueTarget.category } });
		}
	};

	return (
		<Screen>
			<View className="flex-row items-center justify-between gap-3">
				<View className="flex-1">
					<Txt variant="caption" className="text-sm">
						{greeting()}{name ? `, ${name}` : ''}
					</Txt>
					<Txt variant="title" className="mt-1">Pronto a scaldare la voce?</Txt>
				</View>
				<Pressable
					onPress={() => router.push('/profilo')}
					accessibilityRole="button"
					accessibilityLabel="Profilo"
					className="w-11 h-11 rounded-full bg-secondary border border-border items-center justify-center"
				>
					<Txt className="font-heading text-[17px]">{initial}</Txt>
				</Pressable>
			</View>

			<View className="bg-card rounded-[20px] p-4 gap-3">
				<View className="flex-row items-center gap-2">
					<Flame size={20} color={colors.primary} />
					<Txt className="font-heading text-base">
						{count === 0 ? 'Inizia la tua serie oggi' : count === 1 ? '1 giorno di fila' : `${count} giorni di fila`}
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
						<Txt variant="eyebrow" className="text-primary-foreground">{last ? 'Continua' : 'Inizia'}</Txt>
						<Txt className="font-heading text-xl text-primary-foreground mt-1">{continueTarget.title}</Txt>
						<Txt className="font-body text-[13px] text-primary-foreground">{continueTarget.subtitle}</Txt>
					</View>
					<View className="w-[52px] h-[52px] rounded-full bg-background items-center justify-center">
						<Play size={22} color={colors.primary} fill={colors.primary} />
					</View>
				</Pressable>
			)}

			<Section title="Respirazione" sub={`${families.length} categorie`} onAll={() => router.push('/respira')}>
				{families.map(f => (
					<Tile
						key={f.id}
						icon={breathingIcon(f.id)}
						title={f.id}
						meta={`${f.exercises.length} esercizi`}
						onPress={() => router.push({ pathname: '/respira/[famiglia]', params: { famiglia: f.id } })}
					/>
				))}
			</Section>

			<Section title="Vocalizzi" sub="voce maschile" onAll={() => router.push('/vocalizzi')}>
				{vocalCategories.map(c => (
					<Tile
						key={c}
						icon={vocalIcon(c)}
						title={c}
						onPress={() => router.push({ pathname: '/vocalizzi/[categoria]', params: { categoria: c } })}
					/>
				))}
			</Section>

			<ListRow
				icon={KeyboardMusic}
				title="Piano"
				subtitle="Trova la nota di partenza · Do2–Do5"
				onPress={() => router.push('/piano')}
			/>
		</Screen>
	);
}
