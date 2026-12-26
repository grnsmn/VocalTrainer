import {
	Keyboard,
	type LucideIcon,
	Minus,
	Play,
	Plus,
	Pointer,
	Square,
	ChevronDown,
	Info,
} from 'lucide-react-native';
import { type ReactNode, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';

import { IconButton } from '@/components/Buttons';
import { Chip } from '@/components/Chip';
import { ProgressSegments } from '@/components/ProgressSegments';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import {
	noteLabel as formatNote,
	useNoteNaming,
} from '@/features/piano/labels';
import {
	buildScaleSequence,
	KEYS,
	type Key,
	RANGE,
	SCALE_TYPES,
	type ScaleTypeId,
	scaleFits,
	START_OCTAVES,
	type StartOctave,
} from '@/features/piano/scales';
import { useProgress } from '@/features/progress/store';
import { useUi } from '@/features/ui/store';
import { useI18n } from '@/i18n';
import { PianoKeyboard, usePianoPlayer } from 'react-native-piano-keyboard';
import { GRAND_PIANO } from 'react-native-piano-keyboard/grand-piano';
import { colors } from '@/theme/colors';

const DEFAULT_BPM = 80;
const MIN_BPM = 40;
const MAX_BPM = 160;
const BPM_STEP = 4;

const KEYBOARD_COLORS = {
	background: colors.card,
	white: colors.foreground,
	black: colors.background,
	active: colors.primary,
	border: colors.border,
	label: colors.secondary,
	activeLabel: colors.onPrimary,
};

/** Highest start octave at which the scale fits, for when the key changes. */
function fittingOctave(key: Key, wanted: StartOctave): StartOctave {
	if (scaleFits(key, wanted)) return wanted;
	return (
		[...START_OCTAVES]
			.reverse()
			.find(o => o < wanted && scaleFits(key, o)) ?? START_OCTAVES[0]
	);
}

export default function PianoScreen() {
	const { t } = useI18n();
	const [key, setKey] = useState<Key>('C');
	const [scaleType, setScaleType] = useState<ScaleTypeId>('majorPentatonic');
	const [octave, setOctave] = useState<StartOctave>(3);
	const [bpm, setBpm] = useState(DEFAULT_BPM);
	const player = usePianoPlayer({ samples: GRAND_PIANO });
	const naming = useNoteNaming();
	const markTrained = useProgress(s => s.markTrained);
	const introCollapsed = useUi(st => st.pianoIntroCollapsed);
	const setIntroCollapsed = useUi(st => st.setPianoIntroCollapsed);
	const noteLabel = (note: string) => formatNote(note, naming);

	const sequence = useMemo(
		() => buildScaleSequence(key, scaleType, octave),
		[key, scaleType, octave],
	);
	const current =
		player.playing && player.activeIndex >= 0
			? sequence[player.activeIndex]
			: undefined;

	// A new choice stops the scale that is playing: it no longer matches.
	const choose = (apply: () => void) => {
		player.stop();
		apply();
	};

	return (
		<Screen>
			<View>
				<Txt variant="caption" className="text-sm">
					{t('piano.subtitle')}
				</Txt>
				<Txt variant="title" className="mt-1">
					{t('nav.piano')}
				</Txt>
			</View>

			<View className="bg-card border border-border rounded-[20px] overflow-hidden">
				<Pressable
					accessibilityRole="button"
					accessibilityState={{ expanded: !introCollapsed }}
					onPress={() => setIntroCollapsed(!introCollapsed)}
					className="flex-row items-center gap-3 px-4 min-h-12 active:opacity-70"
				>
					<Info size={18} color={colors.primary} />
					<Txt className="flex-1 font-body-semibold text-[15px]">
						{t('piano.howItWorks')}
					</Txt>
					<ChevronDown
						size={18}
						color={colors.muted}
						style={{
							transform: [
								{ rotate: introCollapsed ? '0deg' : '180deg' },
							],
						}}
					/>
				</Pressable>
				{!introCollapsed && (
					<View className="px-4 pb-4 gap-2.5">
						<Txt className="font-body text-[15px] leading-[22px]">
							{t('piano.intro')}
						</Txt>
						<Tip icon={Pointer} text={t('piano.introTap')} />
						{Platform.OS === 'web' && (
							<Tip
								icon={Keyboard}
								text={t('piano.introComputer')}
							/>
						)}
					</View>
				)}
			</View>

			<View className="gap-3">
				<Section label={t('piano.key')}>
					<ScrollView
						horizontal
						showsHorizontalScrollIndicator={false}
						contentContainerClassName="gap-2"
					>
						{KEYS.map(k => (
							<Chip
								key={k}
								label={noteLabel(k)}
								selected={k === key}
								onPress={() =>
									choose(() => {
										setKey(k);
										setOctave(o => fittingOctave(k, o));
									})
								}
							/>
						))}
					</ScrollView>
				</Section>
				<Section label={t('piano.scale')}>
					<ScrollView
						horizontal
						showsHorizontalScrollIndicator={false}
						contentContainerClassName="gap-2"
					>
						{SCALE_TYPES.map(s => (
							<Chip
								key={s.id}
								label={t(`piano.scales.${s.id}`)}
								selected={s.id === scaleType}
								onPress={() => choose(() => setScaleType(s.id))}
							/>
						))}
					</ScrollView>
				</Section>
				<Section label={t('piano.startOctave')}>
					<View className="flex-row gap-2">
						{START_OCTAVES.map(o => {
							const fits = scaleFits(key, o);
							return (
								<Chip
									key={o}
									label={String(o)}
									accessibilityLabel={
										fits
											? t('piano.octave', { octave: o })
											: t('piano.octaveTooHigh', {
													octave: o,
												})
									}
									selected={o === octave}
									disabled={!fits}
									onPress={() => choose(() => setOctave(o))}
								/>
							);
						})}
					</View>
				</Section>
			</View>

			<View
				className="flex-1 min-h-[120px] justify-center items-center gap-2"
				accessibilityLiveRegion="polite"
			>
				{current ? (
					<>
						<Txt className="font-heading-bold text-[44px] leading-[50px]">
							{noteLabel(current)}
						</Txt>
						<Txt variant="caption" className="text-sm">
							{t('piano.noteOf', {
								index: player.activeIndex + 1,
								total: sequence.length,
							})}
						</Txt>
					</>
				) : (
					<>
						<Txt
							className="font-heading text-base text-center"
							numberOfLines={2}
						>
							{sequence.map(noteLabel).join('  ')}
						</Txt>
						<Txt variant="caption" className="text-sm text-center">
							{t('piano.notesCount', { count: sequence.length })}
						</Txt>
					</>
				)}
				<View className="self-stretch">
					<ProgressSegments
						total={sequence.length}
						current={player.playing ? player.activeIndex : -1}
					/>
				</View>
				{!player.available && (
					<Txt variant="caption" className="text-xs text-center">
						{t('piano.noSound')}
					</Txt>
				)}
			</View>

			<View className="flex-row items-center justify-between">
				<View className="flex-row items-center gap-4">
					<IconButton
						icon={Minus}
						label={t('training.decreaseBpm')}
						onPress={() =>
							setBpm(b => Math.max(MIN_BPM, b - BPM_STEP))
						}
					/>
					<View className="w-14 items-center">
						<Txt className="font-heading text-[26px] leading-8">
							{bpm}
						</Txt>
						<Txt variant="caption" className="text-xs mt-0.5">
							BPM
						</Txt>
					</View>
					<IconButton
						icon={Plus}
						label={t('training.increaseBpm')}
						onPress={() =>
							setBpm(b => Math.min(MAX_BPM, b + BPM_STEP))
						}
					/>
				</View>
				<IconButton
					icon={player.playing ? Square : Play}
					label={player.playing ? t('piano.stop') : t('piano.play')}
					size={68}
					filled
					onPress={() =>
						player.playing
							? player.stop()
							: player.playSequence(sequence, 60 / bpm, {
									onEnd: markTrained,
								})
					}
				/>
			</View>

			<View className="-mx-5 overflow-hidden rounded-t-3xl">
				<PianoKeyboard
					startNote={RANGE.start}
					endNote={RANGE.end}
					activeNotes={current ? [current] : []}
					onPressKey={note => player.noteOn(note)}
					onReleaseKey={player.noteOff}
					computerKeyboard
					colors={KEYBOARD_COLORS}
					height={150}
					keyLabel={noteLabel}
					keyAccessibilityLabel={note =>
						t('piano.keyLabel', { note: noteLabel(note) })
					}
				/>
			</View>
		</Screen>
	);
}

function Section({ label, children }: { label: string; children: ReactNode }) {
	return (
		<View className="gap-2">
			<Txt variant="eyebrow" className="text-muted-foreground">
				{label}
			</Txt>
			{children}
		</View>
	);
}

function Tip({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
	return (
		<View className="flex-row items-start gap-2.5">
			<Icon size={16} color={colors.peach} style={{ marginTop: 2 }} />
			<Txt variant="caption" className="flex-1 text-sm leading-5">
				{text}
			</Txt>
		</View>
	);
}
