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
} from '@/components/PianoSettings';
import { ScoreSheet } from '@/components/ScoreSheet';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { type CatalogType, findType } from '@/features/piano/catalog';
import { noteLabel, useNoteNaming } from '@/features/piano/labels';
import { scoreToMusicXml } from '@/features/piano/musicxml';
import { fittingOctaves, nearestOctave } from '@/features/piano/octaves';
import { patternScore } from '@/features/piano/patterns';
import { usePiano } from '@/features/piano/store';
import { countInBeats } from '@/features/piano/timing';
import { useScorePlayer } from '@/features/piano/useScorePlayer';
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
	const { key, octave: wantedOctave, bpm, setLastTypeId } = usePiano();
	const player = useScorePlayer();
	const [openSetting, setOpenSetting] = useState<PianoSetting | null>(null);

	useEffect(() => {
		setLastTypeId(type.id);
	}, [setLastTypeId, type.id]);

	const fitting = useMemo(
		() => fittingOctaves(o => patternScore(type, key, o)),
		[type, key],
	);
	const octave = nearestOctave(fitting, wantedOctave);
	const score = useMemo(
		() => patternScore(type, key, octave),
		[type, key, octave],
	);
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
