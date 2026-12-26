import { Minus, Plus } from 'lucide-react-native';
import { View } from 'react-native';

import { IconButton } from './Buttons';
import { Txt } from './Txt';

type Step = { label: string; disabled?: boolean; onPress: () => void };

export function Stepper({
	value,
	caption,
	decrease,
	increase,
}: {
	value: string;
	caption: string;
	decrease: Step;
	increase: Step;
}) {
	return (
		<View className="flex-row items-center gap-4">
			<IconButton icon={Minus} {...decrease} />
			<View
				className="min-w-14 items-center"
				accessibilityLiveRegion="polite"
			>
				<Txt className="font-heading text-[26px] leading-8">{value}</Txt>
				<Txt variant="caption" className="text-xs mt-0.5">
					{caption}
				</Txt>
			</View>
			<IconButton icon={Plus} {...increase} />
		</View>
	);
}
