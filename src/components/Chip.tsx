import { Pressable } from 'react-native';

import { Txt } from './Txt';

/** Selectable pill, one of a group of options. */
export function Chip({
	label,
	selected,
	disabled = false,
	onPress,
	accessibilityLabel,
}: {
	label: string;
	selected: boolean;
	disabled?: boolean;
	onPress: () => void;
	accessibilityLabel?: string;
}) {
	return (
		<Pressable
			accessibilityRole="radio"
			accessibilityLabel={accessibilityLabel ?? label}
			accessibilityState={{ selected, disabled }}
			disabled={disabled}
			onPress={onPress}
			className={`min-h-11 px-4 rounded-full border items-center justify-center active:opacity-70 ${
				selected
					? 'bg-primary border-primary'
					: 'bg-secondary border-border'
			} ${disabled ? 'opacity-35' : ''}`}
		>
			<Txt
				className={`font-body-semibold text-sm ${selected ? 'text-primary-foreground' : 'text-foreground'}`}
			>
				{label}
			</Txt>
		</Pressable>
	);
}
