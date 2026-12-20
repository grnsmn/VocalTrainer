# VocalTrainer - instructions for Claude

## Context

VocalTrainer is a cross-platform Expo/React Native app (iOS, Android, and web). It uses:

- Expo ~58.1.4 and React Native 0.88.2
- Expo Router; the entry point is `expo-router/entry`
- React 19 and strict TypeScript
- NativeWind/Tailwind for most layout work
- Zustand for application state
- Firebase Authentication, Realtime Database, and Storage
- Reanimated for native animations
- npm as the package manager (`package-lock.json`, Node 22 in `.nvmrc`)

Follow the local instructions in `AGENTS.md` and this guide. If they conflict, prefer the more specific constraint and preserve existing behavior.

## Commands

Use Node 22 and reproducible installation:

```bash
npm ci
npm start
npm run ios
npm run android
npm run web
npm run lint
npm run typecheck
npm test
npx expo-doctor
```

- To add or update an Expo dependency, use `npx expo install <package>`.
- Do not create or edit native `ios/` or `android/` directories manually. Use `app.json`, config plugins, and EAS.
- Run lint and typecheck before considering a change complete.
- Before changing an Expo, EAS, or React Native API, verify the SDK major version in `package.json` and consult the matching documentation.

## Code organization

```text
src/app/                 Expo Router screens and layouts
src/components/          Reusable UI components
src/features/<domain>/  Domain state, APIs, engines, and logic
src/lib/                 Shared technical integrations (Firebase)
src/theme/               Design tokens and colors
assets/                  Images and audio
```

Rules:

- Files under `src/app/` are routes. Do not place domain logic or reusable components inside routes.
- Group code by feature (`features/breathing`, `features/auth`, `features/progress`, and others), not by technical type.
- Keep files small and focused on one responsibility. A route should orchestrate data, state, and components.
- Use absolute `@/` imports for source code and `@/assets/` imports for assets, as configured in `tsconfig.json`.
- Keep shared domain types in `src/features/*/types.ts`.
- Reuse existing components (`Screen`, `Header`, `Txt`, `Buttons`, `Tile`) before creating new ones.
- Name every file and folder in English, including new screens and components. In `src/app/` the file name is also the URL, so routes, route groups and dynamic params are English too (`breathe/[family].tsx`, `training/[family]/[id].tsx`, `vocal/[category].tsx`, `completed.tsx`, `profile.tsx`), and so are route param keys (`useLocalSearchParams<{ family: string }>()`). Components use English PascalCase file names (`BreathOrb.tsx`, `FloatingTabBar.tsx`). Only user-facing text stays in Italian.

## Clean code

- Use meaningful English names for variables, functions, types, and internal files. User-facing text may remain in Italian.
- Prefer small functions, readable expressions, and few parameters. Extract complex logic from UI code.
- Avoid boolean traps, magic values, and duplication. Extract constants when a value has a clear meaning.
- Keep React effects transparent: name the real dependency, clean up timers and subscriptions, and avoid unnecessary logic in render.
- Do not use `any`. If an external type is incomplete, create a narrow local type and validate runtime data when necessary.
- Handle loading, empty/error, and not-found states explicitly in routes.
- Do not swallow exceptions. Preserve a safe behavior, show relevant user feedback, and use appropriate logging.
- Prefer pure functions for transformations and calculations. Keep effects at boundaries (`api.ts`, stores, hooks, and devices).
- Remove dead code and obsolete variables. Do not add speculative abstractions.
- Comment only non-obvious reasoning or constraints that are difficult to understand. Prefer self-explanatory code over descriptive comments.

## React Native and Expo

- Use Expo Router for navigation and routes. Import `router`, `Link`, and `useLocalSearchParams` from `expo-router`.
- Treat `app.json` as the source of truth for native configuration. Do not edit generated Gradle or Xcode projects.
- Verify behavior on iOS, Android, and web. Use `Platform.OS` only for real platform differences.
- Accessibility is required:
  - For interactive `Pressable` components, set `accessibilityRole`, `accessibilityLabel`, and `accessibilityState` where appropriate.
  - Use `accessibilityLiveRegion` for dynamic feedback.
  - Provide adequate touch targets; use `hitSlop` only when layout requires it.
- Respect safe areas, orientation, keyboards, and screen sizes. Use `Screen`, controlled overflow, and responsive layouts.
- Account for reduced motion, Expo Go, native modules, and web fallbacks.
- Prefer Tailwind tokens and theme values. Use `src/theme/colors.ts` for navigation, icons, animations, and APIs that do not accept classes.
- Use NativeWind for static styles and `StyleSheet.create` or inline styles only for dynamic values, geometry, or native APIs.
- Keep `BreathOrb` and other animations lightweight: avoid unnecessary renders, use focused memoization, and use Reanimated for animation.
- Do not use `setInterval` for timing-sensitive audio behavior. Follow the existing audio-clock pattern in the metronome.

## State and data

- Use Zustand for shared or global state. Use local state for temporary state owned by one screen.
- Select only required state with `useStore(selector)` to limit re-renders.
- Keep persisted state serializable when using `AsyncStorage`/persist; do not persist assets, timers, or functions.
- Firebase synchronization should have one subscriber per resource, with loading and error states handled.
- Validate remote data at API boundaries. Do not rely on `Object.values(value)` without checking minimum schema constraints if the schema changes.
- Keep pure domain logic (`engine.ts`) separate from network calls (`api.ts`) and UI code.
- Never expose credentials or private configuration in source code. Public Expo variables start with `EXPO_PUBLIC_`.
- Keep user-facing text in `src/i18n/translations.ts`; do not add hard-coded labels, errors, accessibility text, or UI messages.
- Use `useI18n()` in React components and `i18n.t(...)` outside React components for localized strings.
- Preserve persisted language state in the UI Zustand store and use `expo-localization` only to choose the initial device locale.
- Remote Firebase/Storage content belongs to the data layer; add domain-specific translation helpers rather than hard-coded language branches in components.

## TypeScript conventions

- Strict TypeScript is enabled. Code must pass `tsc --noEmit`.
- Prefer `type` for data shapes. Use `interface` only when a concrete reason exists.
- Prefer type guards to assertions. Avoid `as any` and unnecessary cast chains.
- Use `readonly` when data must not be mutated.
- Keep prop types close to the component. Extract and name a shared prop type only when it is reused.
- Handle `undefined` and `null` explicitly.

## Testing and validation

- Tests run with `npm test` (Node's test runner through `tsx`) and cover pure modules only: they must not import React Native. Add tests when a change introduces or fixes observable behavior.
- Place tests in a `__tests__` folder next to the module, named `*.test.ts`.
- Cover domain logic edge cases: zero duration, hold phases, cycle completion, out-of-range positions, and missing remote data.
- Tests must not depend on real Firebase, credentials, or remote assets unless they use explicit mocks or fakes.
- The minimum validation before completion is:

```bash
npm run lint
npm run typecheck
npx expo-doctor
```

## EAS and releases

- Android releases use `v*` tags for publication. `workflow_dispatch` can decide whether to submit.
- Do not change `eas.json` or release versions without an explicit request.
- Do not modify secrets or commit `EXPO_TOKEN`, Firebase secrets, or keystores.
- Preserve `appVersionSource: "remote"` and `autoIncrement` instead of manually managing version codes.

## Workflow for every change

1. Read the files directly involved and search for an existing implementation in the project.
2. Define the observable behavior and platforms affected.
3. Make a complete, surgical change. Do not fix unrelated pre-existing issues.
4. Avoid gratuitous refactoring and unnecessary file moves.
5. Update directly related documentation only if behavior or conventions change.
6. Verify lint, typecheck, and `expo-doctor` for native or EAS changes.

## Git and commits

- Use Conventional Commits for commit messages.
- Common types include `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `build`, `ci`, `perf`, `chore`, and `revert`.
- Use this format:

```text
<type>(<scope>): <short description>
```

- Keep commit messages to a maximum of 150 characters, including any scope and body.
- Use imperative, concise descriptions such as `feat(i18n): add persisted language switch`.
