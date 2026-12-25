import { Minus, Plus } from 'lucide-react-native';
import { View } from 'react-native';

import { BPM_STEP, MAX_BPM, MIN_BPM } from '@/features/piano/bpm';
import { useI18n } from '@/i18n';

import { IconButton } from './Buttons';
import { Txt } from './Txt';

/** Tempo with − and + buttons, for what the piano plays. */
export function BpmStepper({
	bpm,
	onChange,
}: {
	bpm: number;
	onChange: (bpm: number) => void;
}) {
	const { t } = useI18n();
	return (
		<View className="flex-row items-center gap-4">
			<IconButton
				icon={Minus}
				label={t('training.decreaseBpm')}
				onPress={() => onChange(Math.max(MIN_BPM, bpm - BPM_STEP))}
			/>
			<View className="w-14 items-center">
				<Txt className="font-heading text-[26px] leading-8">{bpm}</Txt>
				<Txt variant="caption" className="text-xs mt-0.5">
					BPM
				</Txt>
			</View>
			<IconButton
				icon={Plus}
				label={t('training.increaseBpm')}
				onPress={() => onChange(Math.min(MAX_BPM, bpm + BPM_STEP))}
			/>
		</View>
	);
}
