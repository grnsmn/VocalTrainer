import { BPM_STEP, MAX_BPM, MIN_BPM } from '@/features/piano/bpm';
import { useI18n } from '@/i18n';

import { Stepper } from './Stepper';

export function BpmStepper({
	bpm,
	onChange,
}: {
	bpm: number;
	onChange: (bpm: number) => void;
}) {
	const { t } = useI18n();
	return (
		<Stepper
			value={String(bpm)}
			caption="BPM"
			decrease={{
				label: t('training.decreaseBpm'),
				onPress: () => onChange(Math.max(MIN_BPM, bpm - BPM_STEP)),
			}}
			increase={{
				label: t('training.increaseBpm'),
				onPress: () => onChange(Math.min(MAX_BPM, bpm + BPM_STEP)),
			}}
		/>
	);
}
