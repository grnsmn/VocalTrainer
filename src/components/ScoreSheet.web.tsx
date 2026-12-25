import type {
	GraphicalNote,
	OpenSheetMusicDisplay,
	VexFlowGraphicalNote,
} from 'opensheetmusicdisplay';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

import type { ScoreSheetProps } from './ScoreSheet';
import { Txt } from './Txt';

const ZOOM = 1.2;
/** On phones: two measures fit on a line */
const NARROW_ZOOM = 0.8;
const NARROW_BELOW = 500;
const MIN_HEIGHT = 100;

type Status = 'loading' | 'ready' | 'error';

const isDrawn = (note: GraphicalNote): note is VexFlowGraphicalNote =>
	'getSVGGElement' in note;

/** The drawn notes in reading order. Every render draws new elements. */
function noteElements(osmd: OpenSheetMusicDisplay): SVGGElement[] {
	return osmd.GraphicSheet.MeasureList.flat()
		.flatMap(measure => measure.staffEntries)
		.flatMap(entry => entry.graphicalVoiceEntries)
		.flatMap(voice => voice.notes)
		.filter(isDrawn)
		.map(note => note.getSVGGElement());
}

function paint(element: SVGGElement | undefined, color: string) {
	element?.querySelectorAll('path').forEach(path => {
		path.style.fill = color;
		path.style.stroke = color;
	});
}

/** Draws a MusicXML score and highlights the note being played. */
export function ScoreSheet({
	musicXml,
	activeIndex,
	noteNames,
}: ScoreSheetProps) {
	const { t } = useI18n();
	const container = useRef<HTMLDivElement>(null);
	const [notes, setNotes] = useState<SVGGElement[]>([]);
	const [status, setStatus] = useState<Status>('loading');

	useEffect(() => {
		let current = true;
		let osmd: OpenSheetMusicDisplay | undefined;

		async function draw() {
			// Loaded on demand: the library is large and only this screen needs it
			const library = await import('opensheetmusicdisplay');
			if (!current || !container.current) return;
			const display = new library.OpenSheetMusicDisplay(container.current, {
				drawingParameters: 'compacttight',
				drawPartNames: false,
				drawMeasureNumbers: false,
				autoBeam: true,
				defaultColorMusic: colors.foreground,
				// It also draws by itself, when the container changes width
				onRender: () => setNotes(noteElements(display)),
			});
			osmd = display;
			display.Zoom =
				container.current.clientWidth < NARROW_BELOW ? NARROW_ZOOM : ZOOM;
			await display.load(musicXml);
			if (!current) return;
			display.render();
			setStatus('ready');
		}

		draw().catch((error: unknown) => {
			// Leaving the screen aborts a load in progress: not an error
			if (!current) return;
			console.error('Could not draw the score', error);
			setStatus('error');
		});
		return () => {
			current = false;
			osmd?.destroy();
		};
	}, [musicXml]);

	useEffect(() => {
		const active = notes[activeIndex];
		paint(active, colors.primary);
		return () => paint(active, colors.foreground);
	}, [notes, activeIndex]);

	return (
		<View className="bg-card border border-border rounded-[20px] p-4 justify-center">
			{status === 'loading' && <ActivityIndicator color={colors.primary} />}
			{status === 'error' && (
				<Txt className="font-body text-destructive text-center">
					{t('piano.staffError')}
				</Txt>
			)}
			<div
				ref={container}
				role="img"
				aria-label={t('piano.staff', { notes: noteNames })}
				style={{
					minHeight: status === 'ready' ? MIN_HEIGHT : 0,
					width: '100%',
				}}
			/>
		</View>
	);
}
