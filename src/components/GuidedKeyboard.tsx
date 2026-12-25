import { useIsFocused } from 'expo-router';
import { View } from 'react-native';
import { PianoKeyboard } from 'react-native-piano-keyboard';

import { noteLabel, useNoteNaming } from '@/features/piano/labels';
import { RANGE } from '@/features/piano/keys';
import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

const KEYBOARD_COLORS = {
	background: colors.card,
	white: colors.foreground,
	black: colors.background,
	active: colors.primary,
	border: colors.border,
	label: colors.secondary,
	activeLabel: colors.onPrimary,
};

/** The app's piano keyboard, at the bottom of a Screen: lights the notes being played. */
export function GuidedKeyboard({
	activeNotes,
	onPressKey,
	onReleaseKey,
	height = 150,
}: {
	activeNotes: string[];
	onPressKey: (note: string) => void;
	onReleaseKey: (note: string) => void;
	height?: number;
}) {
	const { t } = useI18n();
	const naming = useNoteNaming();
	// Screens underneath stay mounted: only the one in view listens to the computer keys
	const focused = useIsFocused();
	return (
		<View className="-mx-5 overflow-hidden rounded-t-3xl">
			<PianoKeyboard
				startNote={RANGE.start}
				endNote={RANGE.end}
				activeNotes={activeNotes}
				onPressKey={onPressKey}
				onReleaseKey={onReleaseKey}
				computerKeyboard={focused}
				colors={KEYBOARD_COLORS}
				height={height}
				keyLabel={note => noteLabel(note, naming)}
				keyAccessibilityLabel={note =>
					t('piano.keyLabel', { note: noteLabel(note, naming) })
				}
			/>
		</View>
	);
}
