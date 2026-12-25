import BottomSheet, {
	BottomSheetBackdrop,
	type BottomSheetBackdropProps,
	BottomSheetView,
} from '@gorhom/bottom-sheet';
import { X } from 'lucide-react-native';
import { type ReactNode, useCallback, useEffect, useRef } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

import { IconButton } from './Buttons';
import { Txt } from './Txt';

const MAX_WIDTH = 560;

// Light, so that what the choice changes stays visible behind the sheet
const Backdrop = (props: BottomSheetBackdropProps) => (
	<BottomSheetBackdrop
		{...props}
		appearsOnIndex={0}
		disappearsOnIndex={-1}
		opacity={0.35}
	/>
);

/**
 * A panel from the bottom of a full-screen route, as tall as its content.
 * Render it only while it is open: it slides in on mount and calls `onClosed`
 * once it has slid out. It is not a BottomSheetModal because in 5.2.14 that one
 * may not reopen if its parent renders while it closes
 * (gorhom/react-native-bottom-sheet#2818).
 */
export function Sheet({
	title,
	onClosed,
	children,
}: {
	title: string;
	onClosed: () => void;
	children: ReactNode;
}) {
	const { t } = useI18n();
	const sheet = useRef<BottomSheet>(null);
	const { width } = useWindowDimensions();
	const insets = useSafeAreaInsets();
	const close = useCallback(() => sheet.current?.close(), []);

	useEffect(() => {
		if (Platform.OS !== 'web') return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') close();
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [close]);

	return (
		<BottomSheet
			ref={sheet}
			enablePanDownToClose
			onClose={onClosed}
			backdropComponent={Backdrop}
			// Otherwise the whole sheet is one element for screen readers
			accessible={false}
			style={{ marginHorizontal: Math.max(0, (width - MAX_WIDTH) / 2) }}
			backgroundStyle={{ backgroundColor: colors.card }}
			handleIndicatorStyle={{ backgroundColor: colors.muted }}
		>
			<BottomSheetView>
				<View
					accessibilityViewIsModal
					className="px-5 pt-1 gap-4"
					style={{ paddingBottom: insets.bottom + 24 }}
				>
					<View className="flex-row items-center justify-between">
						<Txt variant="heading">{title}</Txt>
						<IconButton icon={X} label={t('common.close')} onPress={close} />
					</View>
					{children}
				</View>
			</BottomSheetView>
		</BottomSheet>
	);
}
