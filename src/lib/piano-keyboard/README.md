# piano-keyboard (future react-native-piano-keyboard 2.0)

Written inside the app, but as a library: once it works it moves to the
`React-Native-PianoKeyboard` repo and replaces version 1.0.3.

Rules while it lives here (an exception to the app's `CLAUDE.md`):

- No imports from the app: no `@/…`, no NativeWind classes, no `useI18n`.
- Styles with `StyleSheet`; colors and user-facing text come in as props.
- Sound through `react-native-audio-api` (peer dependency), scheduled on the audio
  clock. No WebView, no Tone.js, no `expo-av`, no network.

What changes from 1.0.3:

- Keys drawn with views instead of PNG images; colors as props.
- `activeNotes` to highlight keys, and the keyboard scrolls to them.
- `usePianoPlayer()` plays single notes and timed sequences offline. The tone is
  synthesized for now; piano samples can replace it later.
