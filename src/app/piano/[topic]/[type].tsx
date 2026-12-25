import { useLocalSearchParams } from 'expo-router';
import { ChevronLeft, ChevronRight, Play, Square } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { IconButton, SecondaryButton } from '@/components/Buttons';
import { GuidedKeyboard } from '@/components/GuidedKeyboard';
import { Header } from '@/components/Header';
import {
	type PianoSetting,
	PianoSettingsBar,
	PianoSettingSheet,
} from '@/components/PianoSettings';
import { ScoreSheet } from '@/components/ScoreSheet';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { type CatalogType, findType } from '@/features/piano/catalog';
import {
	type Exercise,
	exerciseScore,
	exercisesOf,
	fittingOctaves,
	nearestOctave,
} from '@/features/piano/exercises';
import { noteLabel, useNoteNaming } from '@/features/piano/labels';
import { scoreToMusicXml } from '@/features/piano/musicxml';
import { ALL_MELODIES } from '@/features/piano/personalMelodies';
import { usePiano } from '@/features/piano/store';
import { countInBeats } from '@/features/piano/timing';
import { useScorePlayer } from '@/features/piano/useScorePlayer';
import { useI18n } from '@/i18n';

export default function ExerciseScreen() {
	const { t } = useI18n();
	const params = useLocalSearchParams<{
		topic: string;
		type: string;
		exercise?: string;
	}>();
	const type = findType(params.type);

	if (!type || type.topic !== params.topic) {
		return (
			<Screen edges={['top', 'bottom']}>
				<Header title={t('piano.notFound')} fallback="/piano" />
			</Screen>
		);
	}
	return <ExercisePlayer key={type.id} type={type} startAt={params.exercise} />;
}

function ExercisePlayer({
	type,
	startAt,
}: {
	type: CatalogType;
	startAt?: string;
}) {
	const { t } = useI18n();
	const naming = useNoteNaming();
	const { key, octave: wantedOctave, bpm, setLast } = usePiano();
	const player = useScorePlayer();
	const [openSetting, setOpenSetting] = useState<PianoSetting | null>(null);

	const exercises = useMemo(() => exercisesOf(type, ALL_MELODIES), [type]);
	const [index, setIndex] = useState(() =>
		Math.max(0, exercises.findIndex(e => e.id === startAt)),
	);
	const exercise = exercises[index];
	useEffect(() => {
		setLast({ typeId: type.id, exerciseId: exercise.id });
	}, [setLast, type.id, exercise.id]);

	const fitting = useMemo(
		() => fittingOctaves(o => exerciseScore(type, exercise, key, o)),
		[type, exercise, key],
	);
	const octave = nearestOctave(fitting, wantedOctave);
	const score = useMemo(
		() => exerciseScore(type, exercise, key, octave),
		[type, exercise, key, octave],
	);
	const musicXml = useMemo(() => scoreToMusicXml(score), [score]);

	const current = score.notes[player.activeIndex]?.[0];
	const counting = player.countIn > 0;
	const lit = counting ? [...score.chord] : current ? [current] : [];

	const goTo = (next: number) => {
		player.stop();
		setIndex(next);
	};

	return (
		<View className="flex-1 bg-background">
			<Screen edges={['top', 'bottom']}>
				<Header
					eyebrow={t(`piano.topics.${type.topic}`)}
					title={t(`piano.types.${type.id}`)}
					fallback={`/piano/${type.topic}`}
				/>
				{exercises.length > 1 && (
					<ExerciseSwitcher
						exercise={exercise}
						index={index}
						total={exercises.length}
						onChange={goTo}
					/>
				)}

				<ScoreSheet
					musicXml={musicXml}
					activeIndex={player.activeIndex}
					noteNames={score.notes
						.map(([pitch]) => noteLabel(pitch, naming))
						.join('  ')}
				/>

				<View
					className="flex-1 min-h-[100px] items-center justify-center gap-2"
					accessibilityLiveRegion="polite"
				>
					{counting || current ? (
						<Txt className="font-heading-bold !text-[44px] !leading-[50px]">
							{counting ? player.countIn : noteLabel(current ?? '', naming)}
						</Txt>
					) : (
						<>
							<Txt className="font-heading text-base">
								{t('piano.firstNote', {
									note: noteLabel(score.notes[0][0], naming),
								})}
							</Txt>
							<SecondaryButton
								label={t('piano.playChord')}
								onPress={() => player.previewChord(score.chord)}
							/>
						</>
					)}
					{counting && (
						<Txt variant="caption" className="text-sm">
							{t('piano.countIn')}
						</Txt>
					)}
					{!player.available && (
						<Txt variant="caption" className="text-xs text-center">
							{t('piano.noSound')}
						</Txt>
					)}
				</View>

				<PianoSettingsBar
					octave={octave}
					showKey={exercise.kind === 'pattern'}
					onOpen={setOpenSetting}
				/>
				<View className="items-center">
					<IconButton
						icon={player.running ? Square : Play}
						label={t(player.running ? 'piano.stop' : 'piano.play')}
						size={68}
						filled
						onPress={() =>
							player.running
								? player.stop()
								: player.start(score.notes, {
										bpm,
										chord: score.chord,
										countInBeats: countInBeats(score),
									})
						}
					/>
				</View>

				<GuidedKeyboard
					activeNotes={lit}
					onPressKey={player.noteOn}
					onReleaseKey={player.noteOff}
				/>
			</Screen>
			{openSetting && (
				<PianoSettingSheet
					setting={openSetting}
					octave={octave}
					fittingOctaves={fitting}
					onChange={player.stop}
					onClosed={() => setOpenSetting(null)}
				/>
			)}
		</View>
	);
}

/** Moves between the pattern and the melodies of a type. */
function ExerciseSwitcher({
	exercise,
	index,
	total,
	onChange,
}: {
	exercise: Exercise;
	index: number;
	total: number;
	onChange: (index: number) => void;
}) {
	const { t } = useI18n();
	const name =
		exercise.kind === 'pattern'
			? t('piano.pattern')
			: (exercise.melody.title ?? t(`piano.melodies.${exercise.id}`));
	return (
		<View className="flex-row items-center justify-between gap-3">
			<IconButton
				icon={ChevronLeft}
				label={t('piano.previous')}
				disabled={index === 0}
				onPress={() => onChange(index - 1)}
			/>
			<View className="flex-1 items-center" accessibilityLiveRegion="polite">
				<Txt className="font-body-semibold text-[15px]">{name}</Txt>
				<Txt variant="caption">
					{t('piano.position', { index: index + 1, total })}
				</Txt>
			</View>
			<IconButton
				icon={ChevronRight}
				label={t('piano.next')}
				disabled={index === total - 1}
				onPress={() => onChange(index + 1)}
			/>
		</View>
	);
}
