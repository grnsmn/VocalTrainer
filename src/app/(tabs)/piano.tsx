import { KeyboardMusic } from 'lucide-react-native';
import { View } from 'react-native';

import { Screen } from '@/components/Screen';
import { IconCircle } from '@/components/Tile';
import { Txt } from '@/components/Txt';

// Il piano verrà implementato nel passo F4.7 del piano (docs/piano-rifondazione.md):
// prima va verificato se react-native-piano-keyboard funziona con SDK 58.
export default function PianoScreen() {
	return (
		<Screen>
			<Txt variant="title">Piano</Txt>
			<View className="flex-1 items-center justify-center gap-3 py-16">
				<IconCircle icon={KeyboardMusic} size={64} />
				<Txt variant="heading">Il piano arriva a breve</Txt>
				<Txt variant="caption" className="text-center max-w-[300px]">
					In questa versione di prova ci sono respirazione e vocalizzi. La tastiera Do2–Do5 è il prossimo passo.
				</Txt>
			</View>
		</Screen>
	);
}
