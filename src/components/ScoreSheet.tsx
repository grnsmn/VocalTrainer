import { View } from 'react-native';

import { Txt } from './Txt';

export type ScoreSheetProps = {
	/** A whole score as a MusicXML document */
	musicXml: string;
	/** Note to highlight, counted from the start of the score; -1 for none */
	activeIndex: number;
	/** The notes in words: what screen readers say, and what native shows */
	noteNames: string;
};

/** On native the notes are written out: the staff is on the web only, for now (see ScoreSheet.web.tsx). */
export function ScoreSheet({ noteNames }: ScoreSheetProps) {
	return (
		<View className="bg-card border border-border rounded-[20px] p-4">
			<Txt className="font-heading text-base text-center">{noteNames}</Txt>
		</View>
	);
}
