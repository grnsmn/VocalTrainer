import { useLocalSearchParams } from 'expo-router';
import { Play, Square } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { IconButton, SecondaryButton } from '@/components/Buttons';
import { GuidedKeyboard } from '@/components/GuidedKeyboard';
import { Header } from '@/components/Header';
import {
	type PianoSetting,
	PianoSettingsBar,
	PianoSettingSheet,
	PracticeModeButton,
} from '@/components/PianoSettings';
import { ScoreSheet } from '@/components/ScoreSheet';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { type CatalogType, findType } from '@/features/piano/catalog';
import { noteLabel, useNoteNaming } from '@/features/piano/labels';
import { climbScores, lapAt } from '@/features/piano/laps';
import { scoreToMusicXml } from '@/features/piano/musicxml';
import { fittingOctaves, nearestOctave } from '@/features/piano/octaves';
import { patternScore } from '@/features/piano/patterns';
import { usePiano } from '@/features/piano/store';
import { useScorePlayer } from '@/features/piano/useScorePlayer';
import { useProgress } from '@/features/progress/store';
import { useKeepAwake } from '@/features/ui/useKeepAwake';
import { useI18n } from '@/i18n';

export default function ExerciseScreen() {
	const { t } = useI18n();
	const params = useLocalSearchParams<{ topic: string; type: string }>();
	const type = findType(params.type);

	if (!type || type.topic !== params.topic) {
		return (
			<Screen edges={['top', 'bottom']}>
				<Header title={t('piano.notFound')} fallback="/piano" />
			</Screen>
		);
	}
	return <ExercisePlayer key={type.id} type={type} />;
}

function ExercisePlayer({ type }: { type: CatalogType }) {
	const { t } = useI18n();
	const naming = useNoteNaming();
	const { key, bpm, mode, voiceRange, setLastTypeId, ...piano } = usePiano();
	const player = useScorePlayer();
	useKeepAwake(player.running, 'piano');
	const markTrained = useProgress(s => s.markTrained);
	const finishedLap = player.completed || player.lap > 0;
	useEffect(() => {
		if (finishedLap) markTrained();
	}, [finishedLap, markTrained]);
	const [openSetting, setOpenSetting] = useState<PianoSetting | null>(null);

	useEffect(() => {
		setLastTypeId(type.id);
	}, [setLastTypeId, type.id]);

	const fitting = useMemo(
		() => fittingOctaves(o => patternScore(type, key, o)),
		[type, key],
	);
	const octave = nearestOctave(fitting, piano.octave);
	const chosen = useMemo(
		() => patternScore(type, key, octave),
		[type, key, octave],
	);
	const climb = useMemo(
		() => climbScores(type, voiceRange),
		[type, voiceRange],
	);
	const scores = mode === 'climb' ? climb : [chosen];
	const playLap = lapAt(mode, scores);
	const tooWide = scores.length === 0;
	const score = playLap(player.lap) ?? chosen;
	const suggestClimb =
		player.completed && mode === 'once' && !piano.climbTried;
	const musicXml = useMemo(() => scoreToMusicXml(score), [score]);

	const current = score.notes[player.activeIndex]?.[0];
	const counting = player.countIn > 0;
	const lit = counting ? [...score.chord] : current ? [current] : [];

	return (
		<View className="flex-1 bg-background">
			<Screen edges={['top', 'bottom']}>
				<Header
					eyebrow={t(`piano.topics.${type.topic}`)}
					title={t(`piano.types.${type.id}`)}
					fallback={`/piano/${type.topic}`}
				/>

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
					{tooWide ? (
						<Txt className="text-center">{t('piano.tooWide')}</Txt>
					) : counting || current ? (
						<Txt className="font-heading-bold !text-[44px] !leading-[50px]">
							{counting ? player.countIn : noteLabel(current ?? '', naming)}
						</Txt>
					) : suggestClimb ? (
						<>
							<Txt className="font-heading text-base text-center">
								{t('piano.suggestClimb')}
							</Txt>
							<SecondaryButton
								label={t('piano.tryClimb')}
								onPress={() => {
									piano.setMode('climb');
									setOpenSetting('range');
								}}
							/>
						</>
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
					onOpen={setOpenSetting}
				/>
				<View className="flex-row items-center gap-3">
					<View className="flex-1 items-end">
						<PracticeModeButton onPress={() => setOpenSetting('mode')} />
					</View>
					<IconButton
						icon={player.running ? Square : Play}
						label={t(player.running ? 'piano.stop' : 'piano.play')}
						size={68}
						filled
						disabled={tooWide}
						onPress={() =>
							player.running
								? player.stop()
								: player.start(playLap, bpm)
						}
					/>
					<View className="flex-1">
						{player.running && mode !== 'once' && (
							<LapStatus
								tonic={noteLabel(score.chord[0], naming)}
								lap={player.lap + 1}
								total={mode === 'climb' ? scores.length : undefined}
							/>
						)}
					</View>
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
					onHear={note => player.previewChord([note])}
					onClosed={() => setOpenSetting(null)}
				/>
			)}
		</View>
	);
}

function LapStatus({
	tonic,
	lap,
	total,
}: {
	tonic: string;
	lap: number;
	/** Without it the laps go on until the user stops */
	total?: number;
}) {
	const { t } = useI18n();
	return (
		<>
			<Txt className="font-body-semibold text-[15px]">{tonic}</Txt>
			<Txt variant="caption">
				{total
					? t('piano.lapOf', { lap, total })
					: t('piano.lap', { lap })}
			</Txt>
		</>
	);
}
