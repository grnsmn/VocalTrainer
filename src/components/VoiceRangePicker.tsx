import { View } from 'react-native';

import { noteLabel, useNoteNaming } from '@/features/piano/labels';
import { moveRange } from '@/features/piano/laps';
import type { NoteRange } from '@/features/piano/types';
import { useI18n } from '@/i18n';

import { Stepper } from './Stepper';
import { Txt } from './Txt';

export function VoiceRangePicker({
	range,
	onChange,
}: {
	range: NoteRange;
	/** With the note just chosen, to let it be heard */
	onChange: (range: NoteRange, note: string) => void;
}) {
	const { t } = useI18n();
	const naming = useNoteNaming();
	const step = (end: keyof NoteRange, semitones: number, label: string) => {
		const moved = moveRange(range, end, semitones);
		return {
			label,
			disabled: !moved,
			onPress: () => {
				if (moved) onChange(moved, moved[end]);
			},
		};
	};
	return (
		<View className="gap-4">
			<Txt variant="caption" className="leading-5">
				{t('piano.rangeHint')}
			</Txt>
			<View className="flex-row flex-wrap justify-center gap-x-10 gap-y-4">
				<Stepper
					value={noteLabel(range.low, naming)}
					caption={t('piano.lowest')}
					decrease={step('low', -1, t('piano.lowestDown'))}
					increase={step('low', 1, t('piano.lowestUp'))}
				/>
				<Stepper
					value={noteLabel(range.high, naming)}
					caption={t('piano.highest')}
					decrease={step('high', -1, t('piano.highestDown'))}
					increase={step('high', 1, t('piano.highestUp'))}
				/>
			</View>
		</View>
	);
}
