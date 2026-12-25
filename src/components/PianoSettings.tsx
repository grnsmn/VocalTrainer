import { ChevronDown } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { KEYS, START_OCTAVES, type StartOctave } from '@/features/piano/keys';
import { noteLabel, useNoteNaming } from '@/features/piano/labels';
import { usePiano } from '@/features/piano/store';
import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

import { BpmStepper } from './BpmStepper';
import { Chip } from './Chip';
import { Sheet } from './Sheet';
import { Txt } from './Txt';

export type PianoSetting = 'key' | 'octave' | 'bpm';

/** The settings in use, each one a button that opens its sheet. */
export function PianoSettingsBar({
	octave,
	showKey,
	onOpen,
}: {
	/** The octave being played: the chosen one may not fit the exercise */
	octave: StartOctave;
	showKey: boolean;
	onOpen: (setting: PianoSetting) => void;
}) {
	const { t } = useI18n();
	const naming = useNoteNaming();
	const { key, bpm } = usePiano();
	const keyName = noteLabel(key, naming);
	return (
		<View className="flex-row justify-center gap-2">
			{showKey && (
				<SettingButton
					label={keyName}
					accessibilityLabel={`${t('piano.key')}: ${keyName}`}
					onPress={() => onOpen('key')}
				/>
			)}
			<SettingButton
				label={t('piano.octave', { octave })}
				onPress={() => onOpen('octave')}
			/>
			<SettingButton
				label={t('piano.bpm', { bpm })}
				accessibilityLabel={`${t('piano.tempo')}: ${t('piano.bpm', { bpm })}`}
				onPress={() => onOpen('bpm')}
			/>
		</View>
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
	bpm: 'piano.tempo',
};

/** The sheet of one setting. Render it only while it is open. */
export function PianoSettingSheet({
	setting,
	octave,
	fittingOctaves,
	onChange,
	onClosed,
}: {
	setting: PianoSetting;
	octave: StartOctave;
	fittingOctaves: readonly StartOctave[];
	/** Called before a setting changes: what is playing no longer matches */
	onChange: () => void;
	onClosed: () => void;
}) {
	const { t } = useI18n();
	const naming = useNoteNaming();
	const { key, setKey, setOctave, bpm, setBpm } = usePiano();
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
								onPress={() => change(() => setKey(k))}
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
									onPress={() => change(() => setOctave(o))}
								/>
							</View>
						);
					})}
				</View>
			)}
			{setting === 'bpm' && (
				<View className="items-center">
					<BpmStepper
						bpm={bpm}
						onChange={next => change(() => setBpm(next))}
					/>
				</View>
			)}
		</Sheet>
	);
}
