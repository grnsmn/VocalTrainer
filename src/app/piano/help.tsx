import {
	Keyboard,
	KeyboardMusic,
	type LucideIcon,
	MicVocal,
	TrendingUp,
} from 'lucide-react-native';
import { View } from 'react-native';

import { goBack } from '@/components/Header';
import { Sheet } from '@/components/Sheet';
import { IconCircle } from '@/components/Tile';
import { Txt } from '@/components/Txt';
import { isComputer } from '@/features/ui/device';
import { useI18n } from '@/i18n';

/** A transparent route, so that the sheet also covers the floating tab bar. */
export default function PianoHelpScreen() {
	const { t } = useI18n();
	return (
		<View className="flex-1">
			<Sheet title={t('piano.help')} onClosed={() => goBack('/piano')}>
				<HelpItem
					icon={KeyboardMusic}
					title={t('piano.helpNoteTitle')}
					text={t('piano.helpNote')}
				/>
				<HelpItem
					icon={MicVocal}
					title={t('piano.helpSingTitle')}
					text={t('piano.helpSing')}
				/>
				<HelpItem
					icon={TrendingUp}
					title={t('piano.helpClimbTitle')}
					text={t('piano.helpClimb')}
				/>
				{isComputer() && (
					<HelpItem
						icon={Keyboard}
						title={t('piano.helpComputerTitle')}
						text={t('piano.helpComputer')}
					/>
				)}
			</Sheet>
		</View>
	);
}

function HelpItem({
	icon,
	title,
	text,
}: {
	icon: LucideIcon;
	title: string;
	text: string;
}) {
	return (
		<View className="flex-row gap-3">
			<IconCircle icon={icon} />
			<View className="flex-1">
				<Txt className="font-body-semibold text-[15px]">{title}</Txt>
				<Txt variant="caption" className="leading-5 mt-0.5">
					{text}
				</Txt>
			</View>
		</View>
	);
}
