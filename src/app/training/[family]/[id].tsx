import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import {
	Check,
	Info,
	Minus,
	Pause,
	Play,
	Plus,
	RotateCcw,
	SkipBack,
	SkipForward,
	X,
} from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
	ActivityIndicator,
	Platform,
	Pressable,
	ScrollView,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BreathOrb } from '@/components/BreathOrb';
import { IconButton } from '@/components/Buttons';
import { Header } from '@/components/Header';
import { ProgressSegments } from '@/components/ProgressSegments';
import { Txt } from '@/components/Txt';
import { useFamily } from '@/features/breathing/api';
import {
	countBeats,
	currentBullet,
	isUntimed,
	nextStep,
	orbScale,
	phaseLabel,
	phaseOf,
	START,
} from '@/features/breathing/engine';
import { phaseColor, prepItems, stepHint } from '@/features/breathing/hints';
import {
	metronomeHasSound,
	useMetronome,
} from '@/features/breathing/metronome';
import type { Exercise } from '@/features/breathing/types';
import { useProgress } from '@/features/progress/store';
import { colors } from '@/theme/colors';
import { translateBreathingText, useI18n } from '@/i18n';

const MIN_BPM = 40;
const MAX_BPM = 180;

export default function TrainingScreen() {
	const { t } = useI18n();
	const { family: familyId, id } = useLocalSearchParams<{
		family: string;
		id: string;
	}>();
	const { family, loading } = useFamily(familyId);
	const index = family?.exercises.findIndex(e => e.id === id) ?? -1;
	const exercise = index >= 0 ? family!.exercises[index] : undefined;

	const [bpm, setBpm] = useState(80);
	// While an exercise runs, the "Prima di iniziare" card can be reopened from the header
	const [infoOpen, setInfoOpen] = useState(false);
	const { markCompleted, setLast } = useProgress();

	// Remember the last opened exercise for "Continua" on the home screen.
	useEffect(() => {
		if (exercise && family) {
			setLast({
				kind: 'breathing',
				familyId: family.id,
				exerciseId: exercise.id,
				title: exercise.name,
				subtitle: family.id,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [exercise?.id]);

	const finish = useCallback(() => {
		if (!exercise || !family) return;
		markCompleted(exercise.id);
		router.replace({
			pathname: '/completed',
			params: { family: family.id, id: exercise.id },
		});
	}, [exercise, family, markCompleted]);

	const { pos, playing, countIn, toggle, restart, moveTo } = useMetronome({
		exercise,
		bpm,
		onFinish: finish,
		onStepChange: () => {
			if (Platform.OS !== 'web')
				Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
					() => {},
				);
		},
	});

	useEffect(() => {
		if (!playing) return;
		activateKeepAwakeAsync('training').catch(() => {});
		return () => {
			deactivateKeepAwake('training').catch(() => {});
		};
	}, [playing]);

	const goTo = useCallback(
		(delta: number) => {
			if (!family) return;
			const target = family.exercises[index + delta];
			if (target) router.setParams({ id: target.id });
		},
		[family, index],
	);

	// Web keyboard shortcuts: Space plays/pauses, arrows change exercise.
	useEffect(() => {
		if (Platform.OS !== 'web') return;
		const onKey = (e: KeyboardEvent) => {
			const tag = (e.target as HTMLElement | null)?.tagName;
			if (tag === 'INPUT' || tag === 'TEXTAREA') return;
			if (e.code === 'Space') {
				e.preventDefault();
				toggle();
			} else if (e.code === 'ArrowLeft') goTo(-1);
			else if (e.code === 'ArrowRight') goTo(1);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [goTo, toggle]);

	if (loading) {
		return (
			<View className="flex-1 bg-background items-center justify-center">
				<ActivityIndicator color={colors.primary} />
			</View>
		);
	}
	if (!family || !exercise) {
		return (
			<SafeAreaView className="flex-1 bg-background p-5">
				<Header title={t('training.exerciseNotFound')} fallback="/breathe" />
			</SafeAreaView>
		);
	}

	const untimed = isUntimed(exercise);
	const cycle = exercise.cycles[pos.cycle];
	const bullet = currentBullet(exercise, pos);
	const after = nextStep(exercise, pos);
	const afterBullet = after ? currentBullet(exercise, after.pos) : undefined;
	const phase = bullet ? phaseOf(bullet.definition) : 'hold';
	const prev = family.exercises[index - 1];
	const next = family.exercises[index + 1];
	const stepMs = bullet ? (bullet.duration * 60000) / bpm : 0;
	const started = playing || pos !== START;
	const showPrep = !started || infoOpen;
	const counting = countIn !== null;
	const hold = started && !untimed && !counting && phase === 'hold';
	const hint = bullet ? stepHint(bullet.definition, bullet.duration) : null;
	const focus =
		started && !counting && hint?.parts ? hint.parts[pos.beat] : undefined;

	const orbLabel = untimed
		? t('training.step', { step: pos.step + 1 })
		: counting
			? String(countIn)
			: started
				? t(phaseLabel[phase])
				: t('training.ready');
	const orbSub = untimed
		? t('training.stepOf', { total: cycle?.bullets.length ?? 0 })
		: counting
			? t('training.getReady')
			: started && bullet
				? `${pos.beat + 1} / ${bullet.duration}`
				: t('training.tapHere');
	const start = () => {
		setInfoOpen(false);
		if (!playing) toggle();
	};

	return (
		<SafeAreaView
			edges={['top', 'bottom']}
			className="flex-1 bg-background"
		>
			<View className="flex-1 w-full max-w-[640px] self-center">
				<View className="px-5 pt-4 flex-row items-center gap-2">
					<View className="flex-1">
						<Header
							eyebrow={`${family.id} · ${t('training.indexOf', { index: index + 1, total: family.exercises.length })}`}
							title={exercise.name}
							fallback={`/breathe/${encodeURIComponent(family.id)}`}
						/>
					</View>
				</View>

				<ScrollView
					className="flex-1"
					contentContainerClassName="grow justify-center px-5 py-3 gap-3"
					showsVerticalScrollIndicator={false}
				>
					{showPrep ? (
						<PrepCard
							exercise={exercise}
							bpm={bpm}
							cycleIndex={pos.cycle}
						/>
					) : (
						<View className="gap-3">
							<ProgressSegments
								total={cycle?.bullets.length ?? 0}
								current={pos.step}
								progress={
									untimed || !bullet
										? undefined
										: counting
											? 0
											: (pos.beat + 1) /
												Math.max(bullet.duration, 1)
								}
								durationMs={60000 / bpm}
								color={hold ? colors.peach : colors.primary}
							/>
							<Txt className="font-heading text-[22px] leading-[27px] text-center">
								{translateBreathingText(bullet?.definition || exercise.description || '')}
							</Txt>
						</View>
					)}

					<View className="items-center">
						<BreathOrb
							scale={
								started && !untimed && !counting
									? orbScale(exercise, pos)
									: 0.8
							}
							durationMs={stepMs}
							label={orbLabel}
							sub={orbSub}
							focus={focus}
							hold={hold}
							beats={
								started && !untimed && !showPrep && bullet
									? bullet.duration
									: 0
							}
							beat={counting ? -1 : pos.beat}
							size={showPrep ? 190 : 230}
							onPress={untimed ? undefined : playing ? toggle : start}
							actionLabel={playing ? t('training.pauseLabel') : t('training.startLabel')}
						/>
					</View>

					{!showPrep && hint ? (
						<View
							className="items-center -mt-1"
							accessibilityLiveRegion="polite"
						>
							<View
								style={{
									width: 0,
									height: 0,
									borderLeftWidth: 9,
									borderRightWidth: 9,
									borderBottomWidth: 9,
									borderLeftColor: 'transparent',
									borderRightColor: 'transparent',
									borderBottomColor: hold
										? colors.peach
										: colors.primary,
								}}
							/>
							<View
								className="bg-secondary rounded-2xl px-4 py-2.5 max-w-[360px] -mt-px"
								style={{
									borderWidth: 1.5,
									borderColor: hold
										? colors.peach
										: colors.primary,
								}}
							>
								<Txt className="font-body text-[15px] leading-[21px] text-center">
									{hint.text}
								</Txt>
							</View>
						</View>
					) : null}

					{!showPrep && (
						<View className="flex-row gap-2.5 items-center border-t border-border pt-2.5">
							<Txt
								variant="caption"
								className="font-body-semibold text-xs"
							>
								{t('training.then')}
							</Txt>
							<Txt
								variant="caption"
								className="flex-1 text-sm"
								numberOfLines={2}
							>
								{afterBullet
									? translateBreathingText(afterBullet.definition)
									: t('training.endExercise')}
								{untimed
									? ''
									: afterBullet
										? ` · ${afterBullet.duration} ${t('training.beats')}`
										: ''}
							</Txt>
						</View>
					)}
				</ScrollView>

				<View className="bg-card border-t border-border rounded-t-[28px] px-5 pt-4 pb-5 items-center gap-3">
					{!untimed && (
						<View className="flex-row items-center gap-5">
							<IconButton
								icon={Minus}
								label={t('training.decreaseBpm')}
								onPress={() =>
									setBpm(b => Math.max(MIN_BPM, b - 4))
								}
							/>
							<View className="w-20 items-center">
								<Txt className="font-heading text-[30px] leading-8">
									{bpm}
								</Txt>
								<Txt variant="caption" className="text-xs">
									BPM
								</Txt>
							</View>
							<IconButton
								icon={Plus}
								label={t('training.increaseBpm')}
								onPress={() =>
									setBpm(b => Math.min(MAX_BPM, b + 4))
								}
							/>
						</View>
					)}
					{!untimed && !metronomeHasSound && (
						<Txt variant="caption" className="text-xs text-center">
							{t('training.expoGoSound')}
						</Txt>
					)}
					<View className="self-stretch flex-row items-center justify-between">
						<NavButton
							label={prev?.name ?? t('common.start')}
							icon={SkipBack}
							a11y={t('training.previousExercise')}
							disabled={!prev}
							onPress={() => goTo(-1)}
						/>
						<NavButton
							label={t('training.restart')}
							icon={RotateCcw}
							a11y={t('training.restart')}
							disabled={!started}
							onPress={() => {
								setInfoOpen(false);
								if (untimed) moveTo(START);
								else restart();
							}}
						/>
						{untimed ? (
							<Pressable
								accessibilityRole="button"
								onPress={() => {
									const res = nextStep(exercise, pos);
									if (res) moveTo(res.pos);
									else finish();
								}}
								className="h-[76px] px-6 rounded-full bg-primary items-center justify-center active:opacity-80"
							>
								<Txt className="font-body-semibold text-base text-primary-foreground">
									{after ? t('common.forward') : t('common.finish')}
								</Txt>
							</Pressable>
						) : (
							<IconButton
								icon={playing ? Pause : Play}
								label={playing ? t('common.pause') : t('common.start')}
								size={76}
								filled
								onPress={playing ? toggle : start}
							/>
						)}
						<NavButton
							label={infoOpen ? t('common.close') : t('training.howToShort')}
							icon={infoOpen ? X : Info}
							a11y={
								infoOpen
									? t('training.closeHowTo')
									: t('training.howTo')
							}
							disabled={!started}
							onPress={() => setInfoOpen(o => !o)}
						/>
						<NavButton
							label={next?.name ?? t('common.finish')}
							icon={SkipForward}
							a11y={t('training.nextExercise')}
							disabled={!next}
							onPress={() => goTo(1)}
						/>
					</View>
				</View>
			</View>
		</SafeAreaView>
	);
}

/** Before starting: how to do it (ticked in peach) and the cycle at a glance. Tapping the orb starts. */
function PrepCard({ exercise, bpm, cycleIndex }: { exercise: Exercise; bpm: number; cycleIndex: number }) {
	const { t } = useI18n();
	const [ticked, setTicked] = useState<Record<string, boolean>>({});
	const items = prepItems(exercise.description);
	const bullets = exercise.cycles[cycleIndex]?.bullets ?? [];
	const beats = bullets.reduce((s, b) => s + b.duration, 0);
	const secs = Math.round((countBeats(exercise) * 60) / bpm);
	const duration =
		secs >= 60
			? t('training.durationMinutes', { minutes: Math.floor(secs / 60), seconds: secs % 60 ? ` ${secs % 60} s` : '' })
			: t('training.durationSeconds', { seconds: secs });
	const untimed = isUntimed(exercise);

	return (
		<View className="bg-card border border-border rounded-[20px] px-4 py-3.5 gap-2.5">
			<View className="flex-row justify-between items-baseline gap-2">
				<Txt className="font-heading text-[17px]">
					{t('training.beforeStart')}
				</Txt>
				{!untimed && (
					<Txt variant="caption" className="text-xs">
						≈ {duration} a {bpm} BPM
					</Txt>
				)}
			</View>
			{items.map(item => {
				const on = !!ticked[item];
				return (
					<Pressable
						key={item}
						accessibilityRole="checkbox"
						accessibilityState={{ checked: on }}
						onPress={() => setTicked(t => ({ ...t, [item]: !on }))}
						className="flex-row items-start gap-3 min-h-11 py-1"
					>
						<View
							style={{
								width: 22,
								height: 22,
								marginTop: 1,
								borderRadius: 11,
								borderWidth: 1.5,
								borderColor: on ? colors.peach : colors.muted,
								backgroundColor: on
									? colors.peach
									: 'transparent',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							{on && (
								<Check
									size={14}
									color={colors.onPrimary}
									strokeWidth={3}
								/>
							)}
						</View>
						<Txt className="font-body text-[15px] leading-[21px] flex-1">
							{item}
						</Txt>
					</Pressable>
				);
			})}
			{!untimed && bullets.length > 0 && (
				<View className="border-t border-border pt-2.5 gap-1.5">
					<View className="flex-row justify-between">
						<Txt
							variant="caption"
							className="font-body-semibold text-xs"
						>
							{t('training.cycle')}
						</Txt>
						<Txt variant="caption" className="text-xs">
							{bullets.length} {bullets.length === 1 ? t('training.stepLabel') : t('training.stepsLabel')} · {beats} {t('training.beats')}
							{exercise.cycles.length > 1
								? ` · ${exercise.cycles.length} ${exercise.cycles.length === 1 ? t('training.cycleLabel') : t('training.cyclesLabel')}`
								: ''}
						</Txt>
					</View>
					<View className="flex-row gap-[3px] h-2">
						{bullets.map((b, i) => (
							<View
								key={i}
								style={{
									flex: Math.max(b.duration, 1),
									borderRadius: 4,
									backgroundColor:
										phaseColor[phaseOf(b.definition)],
								}}
							/>
						))}
					</View>
					<View className="flex-row gap-3">
						{(['in', 'out', 'hold'] as const).map(p => (
							<View
								key={p}
								className="flex-row items-center gap-1"
							>
								<View
									style={{
										width: 8,
										height: 8,
										borderRadius: 4,
										backgroundColor: phaseColor[p],
									}}
								/>
								<Txt variant="caption" className="text-[11px]">
									{t(phaseLabel[p])}
								</Txt>
							</View>
						))}
					</View>
				</View>
			)}
		</View>
	);
}

function NavButton({
	label,
	a11y,
	icon,
	disabled,
	onPress,
}: {
	label: string;
	a11y: string;
	icon: typeof Play;
	disabled: boolean;
	onPress: () => void;
}) {
	return (
		<View
			className={`w-[64px] items-center gap-1.5 ${disabled ? 'opacity-35' : ''}`}
		>
			<IconButton
				icon={icon}
				label={a11y}
				size={48}
				disabled={disabled}
				onPress={onPress}
			/>
			<Txt
				variant="caption"
				className="text-xs text-center"
				numberOfLines={2}
			>
				{label}
			</Txt>
		</View>
	);
}
