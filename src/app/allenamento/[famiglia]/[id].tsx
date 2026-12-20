import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { Info, Minus, Pause, Play, Plus, SkipBack, SkipForward } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BreathOrb } from '@/components/BreathOrb';
import { IconButton } from '@/components/Buttons';
import { Header } from '@/components/Header';
import { ProgressSegments } from '@/components/ProgressSegments';
import { Txt } from '@/components/Txt';
import { useFamily } from '@/features/breathing/api';
import {
	currentBullet,
	isUntimed,
	nextBeat,
	nextStep,
	orbScale,
	phaseLabel,
	phaseOf,
	type Position,
	START,
} from '@/features/breathing/engine';
import { useProgress } from '@/features/progress/store';
import { colors } from '@/theme/colors';

const MIN_BPM = 40;
const MAX_BPM = 180;

export default function TrainingScreen() {
	const { famiglia, id } = useLocalSearchParams<{ famiglia: string; id: string }>();
	const { family, loading } = useFamily(famiglia);
	const index = family?.exercises.findIndex(e => e.id === id) ?? -1;
	const exercise = index >= 0 ? family!.exercises[index] : undefined;

	const [pos, setPos] = useState<Position>(START);
	const [playing, setPlaying] = useState(false);
	const [bpm, setBpm] = useState(72);
	const posRef = useRef(pos);
	useEffect(() => {
		posRef.current = pos;
	}, [pos]);

	const click1 = useAudioPlayer(require('@/assets/sounds/click1-v2.mp3'));
	const click2 = useAudioPlayer(require('@/assets/sounds/click2-v2.mp3'));
	const { markCompleted, setLast } = useProgress();

	// Ricomincia da capo quando cambia esercizio (aggiornato durante il render,
	// come suggerisce React, invece che in un effetto).
	const [shownId, setShownId] = useState(exercise?.id);
	if (exercise?.id !== shownId) {
		setShownId(exercise?.id);
		setPos(START);
		setPlaying(false);
	}

	// Ricorda l'ultimo esercizio aperto per "Continua" nella home.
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
		setPlaying(false);
		markCompleted(exercise.id);
		router.replace({ pathname: '/completato', params: { famiglia: family.id, id: exercise.id } });
	}, [exercise, family, markCompleted]);

	const onStepChange = () => {
		if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
	};

	// Metronomo: un battito ogni 60/bpm secondi.
	useEffect(() => {
		if (!playing || !exercise) return;
		const timer = setInterval(() => {
			const b = currentBullet(exercise, posRef.current);
			const lastBeat = b ? posRef.current.beat + 1 >= b.duration : false;
			const player = lastBeat ? click2 : click1;
			player.seekTo(0);
			player.play();
			const res = nextBeat(exercise, posRef.current);
			if (!res) {
				finish();
				return;
			}
			if (res.stepChanged) onStepChange();
			posRef.current = res.pos;
			setPos(res.pos);
		}, 60000 / bpm);
		return () => clearInterval(timer);
	}, [playing, bpm, exercise, click1, click2, finish]);

	// Schermo sempre acceso durante l'esercizio.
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

	// Scorciatoie da tastiera sul web: Spazio avvia o mette in pausa, frecce cambiano esercizio.
	useEffect(() => {
		if (Platform.OS !== 'web') return;
		const onKey = (e: KeyboardEvent) => {
			const tag = (e.target as HTMLElement | null)?.tagName;
			if (tag === 'INPUT' || tag === 'TEXTAREA') return;
			if (e.code === 'Space') {
				e.preventDefault();
				setPlaying(p => !p);
			} else if (e.code === 'ArrowLeft') goTo(-1);
			else if (e.code === 'ArrowRight') goTo(1);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [goTo]);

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
				<Header title="Esercizio non trovato" fallback="/respira" />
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

	const orbLabel = untimed ? `Passo ${pos.step + 1}` : started ? phaseLabel[phase] : 'Pronto';
	const orbSub = untimed
		? `di ${cycle?.bullets.length ?? 0}`
		: started && bullet
			? `${pos.beat + 1} / ${bullet.duration}`
			: 'Tocca play';

	return (
		<SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-background">
			<View className="flex-1 w-full max-w-[640px] self-center">
				<View className="px-5 pt-4 gap-3">
					<Header
						eyebrow={`${family.id} · ${index + 1} di ${family.exercises.length}`}
						title={exercise.name}
						fallback={`/respira/${encodeURIComponent(family.id)}`}
					/>
					{exercise.description ? (
						<View className="flex-row gap-2 items-start">
							<Info size={16} color={colors.primary} style={{ marginTop: 2 }} />
							<Txt variant="caption" className="flex-1 leading-[18px]">{exercise.description}</Txt>
						</View>
					) : null}
					<View className="gap-2">
						<View className="flex-row justify-between items-baseline">
							<Txt className="font-heading text-[15px]">
								Passo {pos.step + 1} di {cycle?.bullets.length ?? 0}
							</Txt>
							<Txt variant="caption" className="text-xs">
								Ciclo {pos.cycle + 1} di {exercise.cycles.length}
							</Txt>
						</View>
						<ProgressSegments total={cycle?.bullets.length ?? 0} current={pos.step} />
					</View>
				</View>

				<View className="flex-1 items-center justify-center min-h-[280px]">
					<BreathOrb
						scale={started && !untimed ? orbScale(exercise, pos) : 0.8}
						durationMs={stepMs}
						label={orbLabel}
						sub={orbSub}
					/>
				</View>

				<View className="mx-5 mb-4 bg-card border border-border rounded-[20px] px-4 py-3.5">
					<Txt className="font-heading text-lg leading-[23px]">{bullet?.definition || exercise.description}</Txt>
					<Txt variant="caption" className="text-xs mt-1">
						{untimed ? 'Senza tempo: vai avanti quando sei pronto' : `${bullet?.duration ?? 0} tempi`}
						{afterBullet ? ` · poi: ${afterBullet.definition}` : ' · ultimo passo'}
					</Txt>
				</View>

				<View className="bg-card border-t border-border rounded-t-[28px] px-5 pt-4 pb-5 items-center gap-3">
					{!untimed && (
						<View className="flex-row items-center gap-5">
							<IconButton icon={Minus} label="Diminuisci BPM" onPress={() => setBpm(b => Math.max(MIN_BPM, b - 4))} />
							<View className="w-24 items-center">
								<Txt className="font-heading text-[30px] leading-8">{bpm}</Txt>
								<Txt variant="caption" className="text-xs">BPM</Txt>
							</View>
							<IconButton icon={Plus} label="Aumenta BPM" onPress={() => setBpm(b => Math.min(MAX_BPM, b + 4))} />
						</View>
					)}
					<View className="flex-row items-start justify-center gap-6">
						<NavButton label={prev?.name ?? 'Inizio'} icon={SkipBack} a11y="Esercizio precedente" disabled={!prev} onPress={() => goTo(-1)} />
						{untimed ? (
							<Pressable
								accessibilityRole="button"
								onPress={() => {
									const res = nextStep(exercise, pos);
									if (res) setPos(res.pos);
									else finish();
								}}
								className="h-[76px] px-7 rounded-full bg-primary items-center justify-center active:opacity-80"
							>
								<Txt className="font-body-semibold text-base text-primary-foreground">{after ? 'Avanti' : 'Fine'}</Txt>
							</Pressable>
						) : (
							<IconButton
								icon={playing ? Pause : Play}
								label={playing ? 'Pausa' : 'Avvia'}
								size={76}
								filled
								onPress={() => setPlaying(p => !p)}
							/>
						)}
						<NavButton label={next?.name ?? 'Fine'} icon={SkipForward} a11y="Esercizio successivo" disabled={!next} onPress={() => goTo(1)} />
					</View>
				</View>
			</View>
		</SafeAreaView>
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
		<View className={`w-[84px] items-center gap-1.5 pt-3 ${disabled ? 'opacity-35' : ''}`}>
			<IconButton icon={icon} label={a11y} size={52} disabled={disabled} onPress={onPress} />
			<Txt variant="caption" className="text-xs text-center" numberOfLines={2}>{label}</Txt>
		</View>
	);
}
