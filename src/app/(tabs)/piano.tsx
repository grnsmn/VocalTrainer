import { router } from 'expo-router';
import { Play } from 'lucide-react-native';
import { useState } from 'react';
import {
	Platform,
	Pressable,
	ScrollView,
	useWindowDimensions,
	View,
} from 'react-native';

import { GuidedKeyboard } from '@/components/GuidedKeyboard';
import { PlayedNoteCard } from '@/components/PlayedNoteCard';
import { Screen } from '@/components/Screen';
import { IconCircle, ListRow } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import {
	findType,
	type TopicId,
	TOPICS,
	typesOf,
} from '@/features/piano/catalog';
import { TOPIC_ICONS } from '@/features/piano/icons';
import { usePiano } from '@/features/piano/store';
import { useScorePlayer } from '@/features/piano/useScorePlayer';
import { SIDEBAR_FROM } from '@/features/ui/tabBar';
import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

/** Below this height the note card and the keyboard shrink, to leave room for the topics */
const SHORT_SCREEN = 700;
const SHORT_KEYBOARD_HEIGHT = 120;

export default function PianoScreen() {
	const { t } = useI18n();
	const last = usePiano(s => s.last);
	const lastType = findType(last?.typeId);
	const player = useScorePlayer();
	/** The last key pressed stays on the staff after its release, to have time to read it */
	const [played, setPlayed] = useState<{ note: string; held: boolean } | null>(
		null,
	);
	const { width, height } = useWindowDimensions();
	const short = height < SHORT_SCREEN;
	const onComputer = Platform.OS === 'web' && width >= SIDEBAR_FROM;

	return (
		<Screen scroll={false}>
			{/* The topics scroll when short of space; the keyboard always stays in view */}
			<ScrollView
				className="flex-1"
				contentContainerClassName="gap-4 grow"
				showsVerticalScrollIndicator={false}
			>
				<View>
					<Txt variant="caption" className="text-sm">
						{t('piano.subtitle')}
					</Txt>
					<Txt variant="title" className="mt-1">
						{t('nav.piano')}
					</Txt>
				</View>

				{last && lastType && (
					<ListRow
						icon={TOPIC_ICONS[lastType.topic]}
						title={t(`piano.types.${lastType.id}`)}
						subtitle={`${t('piano.continue')} · ${t(`piano.topics.${lastType.topic}`)}`}
						trailing={
							<Play size={20} color={colors.primary} fill={colors.primary} />
						}
						highlighted
						onPress={() =>
							router.push({
								pathname: '/piano/[topic]/[type]',
								params: {
									topic: lastType.topic,
									type: lastType.id,
									exercise: last.exerciseId,
								},
							})
						}
					/>
				)}

				<Txt variant="heading">{t('piano.whatToTrain')}</Txt>
				<View className="flex-row flex-wrap gap-3">
					{TOPICS.map(topic => (
						<TopicCard key={topic} topic={topic} />
					))}
				</View>
			</ScrollView>

			<PlayedNoteCard
				note={played?.note}
				held={played?.held ?? false}
				compact={short}
				hint={t(
					!player.available
						? 'piano.noSound'
						: onComputer
							? 'piano.introComputer'
							: 'piano.introTap',
				)}
			/>
			<GuidedKeyboard
				height={short ? SHORT_KEYBOARD_HEIGHT : undefined}
				activeNotes={[]}
				onPressKey={note => {
					player.noteOn(note);
					setPlayed({ note, held: true });
				}}
				onReleaseKey={note => {
					player.noteOff(note);
					setPlayed(last =>
						last?.note === note ? { note, held: false } : last,
					);
				}}
			/>
		</Screen>
	);
}

function TopicCard({ topic }: { topic: TopicId }) {
	const { t } = useI18n();
	return (
		<Pressable
			accessibilityRole="button"
			onPress={() =>
				router.push({ pathname: '/piano/[topic]', params: { topic } })
			}
			className="grow basis-[45%] bg-card border border-border flex-row items-center rounded-[20px] p-3 gap-3 active:opacity-80"
		>
			<IconCircle icon={TOPIC_ICONS[topic]} size={36} />
			<View className="flex-1 min-w-0">
				<Txt className="font-heading text-[17px] leading-[22px]">
					{t(`piano.topics.${topic}`)}
				</Txt>
				<Txt variant="caption">
					{t('piano.typesCount', { count: typesOf(topic).length })}
				</Txt>
			</View>
		</Pressable>
	);
}
