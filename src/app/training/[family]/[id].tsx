import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import {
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
	useWindowDimensions,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BreathOrb } from '@/components/BreathOrb';
import { StepCard } from '@/components/StepCard';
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
import {
	phaseColor,
	phaseColorVivid,
	prepItems,
} from '@/features/breathing/hints';
import { phaseIcon } from '@/features/breathing/icons';
import {
	metronomeHasSound,
	useMetronome,
} from '@/features/breathing/metronome';
import type { Exercise } from '@/features/breathing/types';
import { useProgress } from '@/features/progress/store';
import { colors } from '@/theme/colors';
import { translateBreathingText, useI18n } from '@/i18n';

const MIN_BPM = 40;
/** Next-step card: room for this many lines of step text. */
const NEXT_STEP_LINES = 3;
const NEXT_STEP_LINE_HEIGHT = 22;
/** Breath orb size: as wide as the content allows, within these bounds. */
const ORB_MIN = 220;
const ORB_MAX = 340;
/** Content width cap and side padding of the screen. */
const CONTENT_MAX = 640;
const CONTENT_PADDING = 40;
const MAX_BPM = 180;
const LEGEND_ICON_SIZE = 12;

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
	// The orb is the star of the screen: as large as width allows, but never more than
	// ~42% of the height so the controls stay visible on short phones.
	const { width, height } = useWindowDimensions();
	const orbSize = Math.round(
		Math.max(
			ORB_MIN,
			Math.min(
				ORB_MAX,
				Math.min(width, CONTENT_MAX) - CONTENT_PADDING,
				height * 0.42,
			),
		),
	);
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
				<Header
					title={t('training.exerciseNotFound')}
					fallback="/breathe"
				/>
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
	// Phase being performed now: none before the start, during the count-in or without a metronome
	const activePhase =
		started && !untimed && !counting ? phase : undefined;
	const stepText = translateBreathingText(
		bullet?.definition || exercise.description || '',
	).trim();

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
					contentContainerClassName="grow justify-center px-5 py-4 gap-4"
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
							<NextStep
								text={
									afterBullet
										? translateBreathingText(
												afterBullet.definition,
											)
										: t('training.endExercise')
								}
								meta={
									afterBullet && !untimed
										? `${afterBullet.duration} ${t('training.beats')}`
										: undefined
								}
								color={
									afterBullet
										? phaseColor[
												phaseOf(afterBullet.definition)
											]
										: colors.success
								}
							/>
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
								color={phaseColorVivid[phase]}
								stepColors={cycle?.bullets.map(
									b => phaseColor[phaseOf(b.definition)],
								)}
							/>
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
							tone={
								counting ? 'countIn' : (activePhase ?? 'idle')
							}
							beats={
								started && !untimed && !counting && bullet
									? bullet.duration
									: 0
							}
							beat={pos.beat}
							size={
								showPrep ? Math.round(orbSize * 0.75) : orbSize
							}
							onPress={
								untimed ? undefined : playing ? toggle : start
							}
							actionLabel={
								playing
									? t('training.pauseLabel')
									: t('training.startLabel')
							}
						/>
					</View>

					{!showPrep && stepText ? (
						<StepCard
							text={stepText}
							accent={activePhase && phaseColor[activePhase]}
						/>
					) : null}
				</ScrollView>

				<View className="bg-card border-t border-border rounded-t-[28px] px-5 pt-4 pb-5 items-center gap-4">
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
								<Txt
									variant="caption"
									className="text-xs mt-0.5"
								>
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
							label={t('common.restart')}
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
									{after
										? t('common.forward')
										: t('common.finish')}
								</Txt>
							</Pressable>
						) : (
							<IconButton
								icon={playing ? Pause : Play}
								label={
									playing
										? t('common.pause')
										: t('common.start')
								}
								size={76}
								filled
								onPress={playing ? toggle : start}
							/>
						)}
						<NavButton
							label={
								infoOpen
									? t('common.close')
									: t('training.howToShort')
							}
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

/** Before starting: how to do it and the cycle at a glance. Tapping the orb starts. */
function PrepCard({
	exercise,
	bpm,
	cycleIndex,
}: {
	exercise: Exercise;
	bpm: number;
	cycleIndex: number;
}) {
	const { t } = useI18n();
	const items = prepItems(exercise.description);
	const bullets = exercise.cycles[cycleIndex]?.bullets ?? [];
	const beats = bullets.reduce((s, b) => s + b.duration, 0);
	const secs = Math.round((countBeats(exercise) * 60) / bpm);
	const duration =
		secs >= 60
			? t('training.durationMinutes', {
					minutes: Math.floor(secs / 60),
					seconds: secs % 60 ? ` ${secs % 60} s` : '',
				})
			: t('training.durationSeconds', { seconds: secs });
	const untimed = isUntimed(exercise);

	return (
		<View className="bg-card border border-border rounded-[20px] px-4 py-4 gap-3">
			<View className="flex-row justify-between items-baseline gap-2">
				<Txt className="font-heading text-[17px]">
					{t('training.beforeStart')}
				</Txt>
				{!untimed && (
					<Txt variant="caption" className="text-xs">
						{t('training.durationAtBpm', { duration, bpm })}
					</Txt>
				)}
			</View>
			{items.map(item => (
				<View key={item} className="flex-row items-start gap-3">
					<View
						style={{
							width: 7,
							height: 7,
							marginTop: 7,
							borderRadius: 4,
							backgroundColor: colors.peach,
						}}
					/>
					<Txt className="font-body text-[15px] leading-[21px] flex-1">
						{item}
					</Txt>
				</View>
			))}
			{!untimed && bullets.length > 0 && (
				<View className="border-t border-border pt-3 gap-2.5">
					<View className="flex-row justify-between items-baseline gap-3">
						<Txt
							variant="caption"
							className="font-body-semibold text-xs shrink-0"
						>
							{t('training.cycle')}
						</Txt>
						<Txt variant="caption" className="text-xs">
							{bullets.length}{' '}
							{bullets.length === 1
								? t('training.stepLabel')
								: t('training.stepsLabel')}{' '}
							· {beats} {t('training.beats')}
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
					<View className="flex-row gap-4">
						{(['in', 'out', 'hold'] as const).map(p => {
							const Icon = phaseIcon[p];
							return (
								<View
									key={p}
									className="flex-row items-center gap-1.5"
								>
									<Icon
										size={LEGEND_ICON_SIZE}
										color={phaseColor[p]}
										strokeWidth={3}
									/>
									<Txt
										variant="caption"
										className="text-[11px]"
									>
										{t(phaseLabel[p])}
									</Txt>
								</View>
							);
						})}
					</View>
				</View>
			)}
		</View>
	);
}

/** What comes after the current step, as a pill above the step bar. */
/** Fixed-size card above the step bar: what comes next, with room for long step texts. */
function NextStep({
	text,
	meta,
	color,
}: {
	text: string;
	meta?: string;
	color: string;
}) {
	const { t } = useI18n();
	return (
		<View
			className="bg-card border border-border rounded-2xl px-4 py-3 gap-1.5"
			style={{ borderLeftWidth: 4, borderLeftColor: color }}
			accessibilityLiveRegion="polite"
		>
			<View className="flex-row items-center justify-between gap-3">
				<Txt
					variant="caption"
					className="font-body-semibold text-xs uppercase tracking-wider"
				>
					{t('training.then')}
				</Txt>
				{meta ? (
					<Txt variant="caption" className="text-xs">
						{meta}
					</Txt>
				) : null}
			</View>
			{/* Fixed height for three lines: the layout does not jump between short and long steps */}
			<View
				style={{ height: NEXT_STEP_LINES * NEXT_STEP_LINE_HEIGHT }}
				className="justify-center"
			>
				<Txt
					className="font-body-semibold text-base"
					style={{ lineHeight: NEXT_STEP_LINE_HEIGHT }}
					numberOfLines={NEXT_STEP_LINES}
				>
					{text}
				</Txt>
			</View>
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
			className={`w-[64px] items-center gap-2 ${disabled ? 'opacity-35' : ''}`}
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
