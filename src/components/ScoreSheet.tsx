import { View } from 'react-native';

import { Txt } from './Txt';

export type ScoreSheetProps = {
	musicXml: string;
	/** Note to highlight; -1 for none */
	activeIndex: number;
	/** For screen readers, and shown on native */
	noteNames: string;
};

/** The staff is on the web only, for now: see ScoreSheet.web.tsx. */
export function ScoreSheet({ noteNames }: ScoreSheetProps) {
	return (
		<View className="bg-card border border-border rounded-[20px] p-4">
			<Txt className="font-heading text-base text-center">{noteNames}</Txt>
		</View>
	);
}
