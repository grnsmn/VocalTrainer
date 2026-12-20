import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
	type LayoutChangeEvent,
	Pressable,
	ScrollView,
	type ScrollViewInstance,
	StyleSheet,
	Text,
	View,
} from 'react-native';

import { useComputerKeyboard } from './computerKeyboard';
import { layoutKeyboard, type PianoKey } from './layout';
import { noteToMidi } from './notes';

export type PianoColors = {
	background: string;
	white: string;
	black: string;
	/** Fill of a highlighted (active) or pressed key */
	active: string;
	border: string;
	label: string;
	activeLabel: string;
};

const DEFAULT_COLORS: PianoColors = {
	background: '#1A1A1A',
	white: '#F5F5F5',
	black: '#222222',
	active: '#8ED1FF',
	border: '#BDBDBD',
	label: '#666666',
	activeLabel: '#111111',
};

/** Black keys are this much shorter than white ones. */
const BLACK_HEIGHT_RATIO = 0.62;

export type PianoKeyboardProps = {
	/** First and last key, e.g. "C2" and "C5" */
	startNote?: string;
	endNote?: string;
	/** Keys to highlight, as note names; enharmonics match ("Db3" lights "C#3") */
	activeNotes?: readonly string[];
	/** A key goes down (touch, click or computer key) */
	onPressKey?: (note: string) => void;
	/** The same key comes back up: pair with onPressKey for held notes */
	onReleaseKey?: (note: string) => void;
	/** Keys ignore presses */
	disabled?: boolean;
	/**
	 * Web only: play from the computer keyboard (A–K white keys, W E T Y U black
	 * keys, Z/X octave down/up). The A key starts on `computerKeyboardStart`.
	 */
	computerKeyboard?: boolean;
	computerKeyboardStart?: string;
	whiteKeyWidth?: number;
	height?: number;
	colors?: Partial<PianoColors>;
	/** Which white keys show their name */
	labels?: 'c' | 'all' | 'none';
	/** Text shown on a key, e.g. for solfège names; defaults to its note name */
	keyLabel?: (note: string) => string;
	/** Screen reader label for a key; defaults to its note name */
	keyAccessibilityLabel?: (note: string) => string;
	/** Scroll so the first highlighted key is in view */
	followActive?: boolean;
};

/**
 * Scrollable piano keyboard drawn with views: no images, colors from props.
 * It only reports presses; sound is up to the caller (see usePianoPlayer).
 */
export function PianoKeyboard({
	startNote = 'C2',
	endNote = 'C5',
	activeNotes = [],
	onPressKey,
	onReleaseKey,
	disabled = false,
	computerKeyboard = false,
	computerKeyboardStart = 'C3',
	whiteKeyWidth = 44,
	height = 170,
	colors: colorOverrides,
	labels = 'c',
	keyLabel = note => note,
	keyAccessibilityLabel = note => note,
	followActive = true,
}: PianoKeyboardProps) {
	const colors = { ...DEFAULT_COLORS, ...colorOverrides };
	const startMidi = noteToMidi(startNote) ?? 36;
	const endMidi = noteToMidi(endNote) ?? 72;
	const layout = useMemo(
		() => layoutKeyboard(startMidi, endMidi, whiteKeyWidth),
		[startMidi, endMidi, whiteKeyWidth],
	);
	const active = useMemo(
		() =>
			new Set(
				activeNotes
					.map(noteToMidi)
					.filter((m): m is number => m != null),
			),
		[activeNotes],
	);

	const typed = useComputerKeyboard({
		enabled: computerKeyboard && !disabled,
		baseMidi: noteToMidi(computerKeyboardStart) ?? startMidi,
		minMidi: layout.keys[0]?.midi ?? startMidi,
		maxMidi: layout.keys.at(-1)?.midi ?? endMidi,
		onPress: onPressKey,
		onRelease: onReleaseKey,
	});

	const scroll = useRef<ScrollViewInstance>(null);
	const [viewportWidth, setViewportWidth] = useState(0);
	// Keys played from the computer keyboard count as highlighted too
	const lit = (midi: number) => active.has(midi) || typed.has(midi);
	const firstActive = layout.keys.find(k => lit(k.midi));
	useEffect(() => {
		if (!followActive || !firstActive || viewportWidth === 0) return;
		const x = firstActive.left + firstActive.width / 2 - viewportWidth / 2;
		scroll.current?.scrollTo({
			x: Math.max(0, Math.min(x, layout.width - viewportWidth)),
			animated: true,
		});
	}, [followActive, firstActive, viewportWidth, layout.width]);

	const onLayout = (e: LayoutChangeEvent) =>
		setViewportWidth(e.nativeEvent.layout.width);
	const whites = layout.keys.filter(k => !k.black);
	const blacks = layout.keys.filter(k => k.black);
	const keyProps = {
		colors,
		height,
		disabled,
		onPressKey,
		onReleaseKey,
		keyLabel,
		keyAccessibilityLabel,
	};

	return (
		<View
			style={[styles.frame, { backgroundColor: colors.background }]}
			onLayout={onLayout}
		>
			<ScrollView
				ref={scroll}
				horizontal
				showsHorizontalScrollIndicator={false}
				contentContainerStyle={
					layout.width < viewportWidth ? styles.centered : undefined
				}
			>
				<View style={{ width: layout.width, height }}>
					{whites.map(k => (
						<Key
							key={k.midi}
							pianoKey={k}
							active={lit(k.midi)}
							showLabel={
								labels === 'all' ||
								(labels === 'c' && k.note.startsWith('C'))
							}
							{...keyProps}
						/>
					))}
					{blacks.map(k => (
						<Key
							key={k.midi}
							pianoKey={k}
							active={lit(k.midi)}
							showLabel={false}
							{...keyProps}
						/>
					))}
				</View>
			</ScrollView>
		</View>
	);
}

const Key = memo(function Key({
	pianoKey: k,
	active,
	showLabel,
	colors,
	height,
	disabled,
	onPressKey,
	onReleaseKey,
	keyLabel,
	keyAccessibilityLabel,
}: {
	pianoKey: PianoKey;
	active: boolean;
	showLabel: boolean;
	colors: PianoColors;
	height: number;
	disabled: boolean;
	onPressKey?: (note: string) => void;
	onReleaseKey?: (note: string) => void;
	keyLabel: (note: string) => string;
	keyAccessibilityLabel: (note: string) => string;
}) {
	const base = k.black ? colors.black : colors.white;
	const [pressed, setPressed] = useState(false);
	// A static style, not ({ pressed }) => …: apps using NativeWind ignore function
	// styles on Pressable on Android, and the keys lost their position and size.
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={keyAccessibilityLabel(k.note)}
			accessibilityState={{ selected: active, disabled }}
			disabled={disabled}
			onPressIn={() => {
				setPressed(true);
				onPressKey?.(k.note);
			}}
			onPressOut={() => {
				setPressed(false);
				onReleaseKey?.(k.note);
			}}
			android_disableSound
			style={[
				styles.key,
				k.black ? styles.black : styles.white,
				{
					left: k.left,
					width: k.width,
					height: k.black ? height * BLACK_HEIGHT_RATIO : height,
					backgroundColor: active || pressed ? colors.active : base,
					borderColor: k.black ? colors.background : colors.border,
				},
			]}
		>
			{showLabel ? (
				<Text
					style={[
						styles.label,
						{ color: active ? colors.activeLabel : colors.label },
					]}
					selectable={false}
				>
					{keyLabel(k.note)}
				</Text>
			) : null}
		</Pressable>
	);
});

const styles = StyleSheet.create({
	frame: { paddingTop: 6, paddingBottom: 8 },
	centered: { flexGrow: 1, justifyContent: 'center' },
	key: {
		position: 'absolute',
		top: 0,
		alignItems: 'center',
		justifyContent: 'flex-end',
		borderWidth: 1,
	},
	white: { borderBottomLeftRadius: 8, borderBottomRightRadius: 8, zIndex: 1 },
	black: {
		borderBottomLeftRadius: 6,
		borderBottomRightRadius: 6,
		zIndex: 2,
		elevation: 2,
	},
	label: { fontSize: 11, marginBottom: 8, fontWeight: '600' },
});
