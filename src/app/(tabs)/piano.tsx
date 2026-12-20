import { KeyboardMusic } from 'lucide-react-native';
import { View } from 'react-native';

import { Screen } from '@/components/Screen';
import { IconCircle } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { useI18n } from '@/i18n';

// TODO: piano comes in step F4.7 of docs/piano-rifondazione.md, after checking
// whether react-native-piano-keyboard works with SDK 58.
export default function PianoScreen() {
	const { t } = useI18n();
	return (
		<Screen>
			<Txt variant="title">{t('nav.piano')}</Txt>
			<View className="flex-1 items-center justify-center gap-3 py-16">
				<IconCircle icon={KeyboardMusic} size={64} />
				<Txt variant="heading">{t('piano.comingSoon')}</Txt>
				<Txt variant="caption" className="text-center max-w-[300px]">
					{t('piano.preview')}
				</Txt>
			</View>
		</Screen>
	);
}
