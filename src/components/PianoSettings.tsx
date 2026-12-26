import { ChevronDown } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { KEYS, START_OCTAVES, type StartOctave } from '@/features/piano/keys';
import { noteLabel, useNoteNaming } from '@/features/piano/labels';
import { PRACTICE_MODES } from '@/features/piano/laps';
import { usePiano } from '@/features/piano/store';
import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

import { BpmStepper } from './BpmStepper';
import { Chip } from './Chip';
import { Sheet } from './Sheet';
import { Txt } from './Txt';
import { VoiceRangePicker } from './VoiceRangePicker';

export type PianoSetting = 'key' | 'octave' | 'range' | 'bpm' | 'mode';

export function PianoSettingsBar({
	octave,
	onOpen,
}: {
	/** The one played: the chosen one may not fit the exercise */
	octave: StartOctave;
	onOpen: (setting: PianoSetting) => void;
}) {
	const { t } = useI18n();
	const naming = useNoteNaming();
	const { key, bpm, mode, voiceRange } = usePiano();
	const keyName = noteLabel(key, naming);
	const range = [voiceRange.low, voiceRange.high]
		.map(note => noteLabel(note, naming))
		.join(' – ');
	return (
		<View className="flex-row justify-center gap-2">
			{mode === 'climb' ? (
				<SettingButton
					label={range}
					accessibilityLabel={`${t('piano.range')}: ${range}`}
					onPress={() => onOpen('range')}
				/>
			) : (
				<>
					<SettingButton
						label={keyName}
						accessibilityLabel={`${t('piano.key')}: ${keyName}`}
						onPress={() => onOpen('key')}
					/>
					<SettingButton
						label={t('piano.octave', { octave })}
						onPress={() => onOpen('octave')}
					/>
				</>
			)}
			<SettingButton
				label={t('piano.bpm', { bpm })}
				accessibilityLabel={`${t('piano.tempo')}: ${t('piano.bpm', { bpm })}`}
				onPress={() => onOpen('bpm')}
			/>
		</View>
	);
}

export function PracticeModeButton({ onPress }: { onPress: () => void }) {
	const { t } = useI18n();
	const mode = t(`piano.modes.${usePiano(s => s.mode)}`);
	return (
		<SettingButton
			label={mode}
			accessibilityLabel={`${t('piano.mode')}: ${mode}`}
			onPress={onPress}
		/>
	);
}

function SettingButton({
	label,
	accessibilityLabel = label,
	onPress,
}: {
	label: string;
	accessibilityLabel?: string;
	onPress: () => void;
}) {
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			onPress={onPress}
			className="min-h-11 flex-row items-center gap-1.5 px-3.5 rounded-full bg-secondary border border-border active:opacity-70"
		>
			<Txt className="font-body-semibold text-sm">{label}</Txt>
			<ChevronDown size={16} color={colors.muted} />
		</Pressable>
	);
}

const TITLES: Record<PianoSetting, string> = {
	key: 'piano.key',
	octave: 'piano.octaveLabel',
	range: 'piano.range',
	bpm: 'piano.tempo',
	mode: 'piano.mode',
};

export function PianoSettingSheet({
	setting,
	octave,
	fittingOctaves,
	onChange,
	onHear,
	onClosed,
}: {
	setting: PianoSetting;
	octave: StartOctave;
	fittingOctaves: readonly StartOctave[];
	onChange: () => void;
	onHear: (note: string) => void;
	onClosed: () => void;
}) {
	const { t } = useI18n();
	const naming = useNoteNaming();
	const piano = usePiano();
	const { key, bpm, mode, voiceRange } = piano;
	const change = (apply: () => void) => {
		onChange();
		apply();
	};
	return (
		<Sheet title={t(TITLES[setting])} onClosed={onClosed}>
			{setting === 'key' && (
				<View className="flex-row flex-wrap gap-2">
					{KEYS.map(k => (
						<View key={k} className="basis-[22%] grow">
							<Chip
								label={noteLabel(k, naming)}
								selected={k === key}
								onPress={() => change(() => piano.setKey(k))}
							/>
						</View>
					))}
				</View>
			)}
			{setting === 'octave' && (
				<View className="flex-row gap-2">
					{START_OCTAVES.map(o => {
						const fits = fittingOctaves.includes(o);
						return (
							<View key={o} className="flex-1">
								<Chip
									label={String(o)}
									accessibilityLabel={t(
										fits ? 'piano.octave' : 'piano.octaveOut',
										{ octave: o },
									)}
									selected={o === octave}
									disabled={!fits}
									onPress={() => change(() => piano.setOctave(o))}
								/>
							</View>
						);
					})}
				</View>
			)}
			{setting === 'range' && (
				<VoiceRangePicker
					range={voiceRange}
					onChange={(range, note) => {
						change(() => piano.setVoiceRange(range));
						onHear(note);
					}}
				/>
			)}
			{setting === 'mode' && (
				<View className="gap-2">
					{PRACTICE_MODES.map(m => (
						<View key={m} className="flex-row items-center gap-3">
							<View className="w-28">
								<Chip
									label={t(`piano.modes.${m}`)}
									selected={m === mode}
									onPress={() => change(() => piano.setMode(m))}
								/>
							</View>
							<Txt variant="caption" className="flex-1 leading-5">
								{t(`piano.modeHints.${m}`)}
							</Txt>
						</View>
					))}
				</View>
			)}
			{setting === 'bpm' && (
				<View className="items-center">
					<BpmStepper
						bpm={bpm}
						onChange={next => change(() => piano.setBpm(next))}
					/>
				</View>
			)}
		</Sheet>
	);
}
