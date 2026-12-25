import { View } from 'react-native';
import Svg, { Ellipse, G, Line, Path, Text as SvgText } from 'react-native-svg';

import { noteLabel, useNoteNaming } from '@/features/piano/labels';
import { type StaffNote, staffNote } from '@/features/piano/staff';
import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

import { BASS_CLEF, TREBLE_CLEF } from './clefPaths';
import { Txt } from './Txt';

// Drawing units: y is 0 on the lowest line and grows downwards
const LINE_GAP = 10;
const STEP = LINE_GAP / 2;
const VIEW = { width: 112, top: -56, height: 84 };
/** Size on short screens, where the topics need the room */
const COMPACT_SCALE = 0.7;
const NOTE_X = 80;
const HEAD = { rx: 6.2, ry: 4.6 };
const STEM_LENGTH = 32;
const MIDDLE_LINE_STEP = 4;
const LINES = [0, 1, 2, 3, 4];
/** Before the first note: the clef of the octave most voices start from */
const EMPTY_CLEF = 'tenor';

/** The note just played, on the staff and by name; a hint until there is one. */
export function PlayedNoteCard({
	note,
	held,
	hint,
	compact = false,
}: {
	note: string | undefined;
	/** The key is still down */
	held: boolean;
	hint: string;
	compact?: boolean;
}) {
	const { t } = useI18n();
	const naming = useNoteNaming();
	const placed = note ? staffNote(note) : null;
	const name = note ? noteLabel(note, naming) : '';
	return (
		<View
			className="flex-row items-center gap-4 bg-card border border-border rounded-[20px] px-4 py-2"
			accessible
			accessibilityLiveRegion="polite"
			accessibilityLabel={note ? t('piano.staff', { notes: name }) : hint}
		>
			<NoteStaff
				placed={placed}
				color={held ? colors.primary : colors.foreground}
				scale={compact ? COMPACT_SCALE : 1}
			/>
			<View className="flex-1">
				{note ? (
					<Txt
						className={`font-heading-bold !text-[32px] !leading-[38px] text-center ${held ? 'text-primary' : 'text-foreground'}`}
					>
						{name}
					</Txt>
				) : (
					<Txt variant="caption" className="leading-5">
						{hint}
					</Txt>
				)}
			</View>
		</View>
	);
}

function NoteStaff({
	placed,
	color,
	scale,
}: {
	placed: StaffNote | null;
	color: string;
	scale: number;
}) {
	const clefId = placed?.clef ?? EMPTY_CLEF;
	const clef = clefId === 'bass' ? BASS_CLEF : TREBLE_CLEF;
	return (
		<Svg
			width={VIEW.width * scale}
			height={VIEW.height * scale}
			viewBox={`0 ${VIEW.top} ${VIEW.width} ${VIEW.height}`}
		>
			{LINES.map(line => (
				<Line
					key={line}
					x1={0}
					x2={VIEW.width}
					y1={-line * LINE_GAP}
					y2={-line * LINE_GAP}
					stroke={colors.muted}
				/>
			))}
			<G x={6 - clef.left} y={-clef.bottomLine}>
				<Path d={clef.path} fill={colors.foreground} />
			</G>
			{clefId === 'tenor' && (
				<SvgText
					x={20}
					y={25}
					fontSize={11}
					fill={colors.foreground}
					textAnchor="middle"
				>
					8
				</SvgText>
			)}
			{placed && <StaffNoteMark placed={placed} color={color} />}
		</Svg>
	);
}

function StaffNoteMark({
	placed: { step, ledgerSteps, accidental },
	color,
}: {
	placed: StaffNote;
	color: string;
}) {
	const y = -step * STEP;
	const stemUp = step < MIDDLE_LINE_STEP;
	const stemX = NOTE_X + (stemUp ? HEAD.rx - 0.7 : 0.7 - HEAD.rx);
	return (
		<>
			{ledgerSteps.map(s => (
				<Line
					key={s}
					x1={NOTE_X - 11}
					x2={NOTE_X + 11}
					y1={-s * STEP}
					y2={-s * STEP}
					stroke={colors.muted}
				/>
			))}
			{accidental === '#' && <Sharp x={NOTE_X - 17} y={y} color={color} />}
			<Ellipse
				cx={NOTE_X}
				cy={y}
				rx={HEAD.rx}
				ry={HEAD.ry}
				fill={color}
				transform={`rotate(-20 ${NOTE_X} ${y})`}
			/>
			<Line
				x1={stemX}
				x2={stemX}
				y1={y}
				y2={y + (stemUp ? -STEM_LENGTH : STEM_LENGTH)}
				stroke={color}
				strokeWidth={1.5}
			/>
		</>
	);
}

/** The keyboard names its black keys with sharps only. */
function Sharp({ x, y, color }: { x: number; y: number; color: string }) {
	return (
		<Path
			d={`M${x - 2} ${y - 9}V${y + 11}M${x + 2} ${y - 11}V${y + 9}M${x - 5} ${y - 2}L${x + 5} ${y - 5}M${x - 5} ${y + 5}L${x + 5} ${y + 2}`}
			stroke={color}
			strokeWidth={1.6}
		/>
	);
}
