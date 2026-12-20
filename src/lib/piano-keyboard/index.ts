// Kept free of app imports (@/…, NativeWind, i18n): it is meant to move into the
// react-native-piano-keyboard package as version 2.0. See README.md here.
export {
	PianoKeyboard,
	type PianoColors,
	type PianoKeyboardProps,
} from './PianoKeyboard';
export {
	usePianoPlayer,
	pianoHasSound,
	type PianoPlayerOptions,
	type SequenceOptions,
} from './usePianoPlayer';
export { useComputerKeyboard } from './computerKeyboard';
export { ensureWebAudioListener } from './webAudioCompat';
export { createPianoSynth, type PianoSynth, type Voice } from './synth';
export { noteToMidi, midiToNote, isBlackKey, midiToFrequency } from './notes';
export { layoutKeyboard, type PianoKey, type KeyboardLayout } from './layout';
