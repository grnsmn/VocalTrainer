import { View } from 'react-native';

import { colors } from '@/theme/colors';

import { Txt } from './Txt';

const POINTER = 9;

/** Speech-bubble card under the breath orb, pointing up at it: the current step's text. */
export function StepCard({ text, hold }: { text: string; hold: boolean }) {
	const accent = hold ? colors.peach : colors.primary;
	return (
		<View className="items-center -mt-1" accessibilityLiveRegion="polite">
			<View
				style={{
					width: 0,
					height: 0,
					borderLeftWidth: POINTER,
					borderRightWidth: POINTER,
					borderBottomWidth: POINTER,
					borderLeftColor: 'transparent',
					borderRightColor: 'transparent',
					borderBottomColor: accent,
				}}
			/>
			<View
				className="bg-secondary rounded-2xl px-4 py-2.5 max-w-[360px] -mt-px"
				style={{ borderWidth: 1.5, borderColor: accent }}
			>
				<Txt className="font-body text-[15px] leading-[21px] text-center">{text}</Txt>
			</View>
		</View>
	);
}
