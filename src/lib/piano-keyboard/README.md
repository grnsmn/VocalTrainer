# piano-keyboard (future react-native-piano-keyboard 2.0)

Written inside the app, but as a library: once it is complete it moves to the
`React-Native-PianoKeyboard` repo and replaces version 1.0.3.

## Rules while it lives here

An exception to the app's `CLAUDE.md`:

- No imports from the app: no `@/…`, no NativeWind classes, no `useI18n`.
- Styles with `StyleSheet`; colors and user-facing text come in as props.
- Sound through `react-native-audio-api` (peer dependency), scheduled on the audio
  clock. No WebView, no Tone.js, no `expo-av`, no network.
- Tests in `__tests__/`, run with `npm test`.

## API

### `<PianoKeyboard>`

Draws the keys and reports presses; it makes no sound by itself.

| Prop | Default | |
| --- | --- | --- |
| `startNote`, `endNote` | `C2`, `C5` | Range; a black key at an end widens it to the next white key |
| `activeNotes` | `[]` | Keys to highlight; enharmonics match (`Db3` lights `C#3`) |
| `onPressKey(note)` | | A key goes down: touch, click or computer key |
| `onReleaseKey(note)` | | The same key comes back up |
| `disabled` | `false` | Keys ignore presses |
| `computerKeyboard` | `false` | Web only: A–K white keys, W E T Y U black keys, Z/X octave |
| `computerKeyboardStart` | `C3` | Note played by the A key |
| `whiteKeyWidth`, `height` | `44`, `170` | Size in points |
| `colors` | dark grey and white | `background`, `white`, `black`, `active`, `border`, `label`, `activeLabel` |
| `labels` | `'c'` | Names on the C keys only, on all white keys, or none |
| `keyLabel(note)` | note name | Text on a key, e.g. Do Re Mi |
| `keyAccessibilityLabel(note)` | note name | Screen reader label |
| `followActive` | `true` | Scrolls to keep the first highlighted key in view |

### `usePianoPlayer({ context? })`

- `noteOn(note, velocity?)` / `noteOff(note)`: a held note, for keys pressed by
  the user. It fades slowly while held, like a piano.
- `playNote(note, { duration?, velocity? })`: a note played once.
- `playSequence(notes, stepSeconds, { startIndex?, velocity?, noteLength?, onStep?, onEnd? })`:
  notes in time, scheduled on the audio clock. `startIndex` resumes a sequence
  from a note.
- `stop()`, `playing`, `activeIndex` (the sounding note, following the audio clock).
- `context`: pass the app's own `AudioContext` to share one clock (e.g. with a
  metronome). Without it the player creates one on the first note and closes it
  on unmount; a context passed in is never closed.
- Without `react-native-audio-api` (e.g. Expo Go) it stays silent and
  `available` is false.

### Helpers

`noteToMidi`, `midiToNote`, `isBlackKey`, `midiToFrequency`, `layoutKeyboard`,
`createPianoSynth`, `useComputerKeyboard`.

## Version 2.0: a breaking release

Decided: 2.0 is a new, incompatible version of `react-native-piano-keyboard`,
with no aliases for the 1.0.3 API. `startKey`, `endKey`, `keyDisabled`,
`MidiProvider` and `useMidi` are gone; a short migration guide from 1.0.3
replaces any compatibility layer.

## Still to do before 2.0

- Piano samples with a clear license, as an instrument to choose next to the synth.
- Glissando (sliding a finger across keys) needs a gesture handler; today each
  key is its own touch target. Several fingers at once already work.
- Build, example app on the current Expo SDK, migration guide from 1.0.3.
