# Cantusbuch Project Status

Last reviewed: 2026-05-14

## Summary

Cantusbuch is an Expo / React Native songbook app. It loads a static song catalog from `assets/songs.json`, shows searchable and filterable song lists, opens individual song detail pages, and stores favourites locally with AsyncStorage.

The project is functional enough to start on web with `npm run web`, but it is old and partly unfinished. The biggest finishing work is an Expo SDK upgrade, cleanup of unfinished notification/deep-link/share code, and hardening the song/favourites UI.

## Current Stack

- Expo SDK: `48.0.x`
- React: `18.2.0`
- React Native: `0.71.14`
- Navigation: React Navigation native stack v6
- Data source: bundled JSON in `assets/songs.json`
- Package lock: Yarn v1 `yarn.lock`
- No README, test setup, TypeScript config, EAS config, or CI config found.

## Existing Features

- Song catalog with 528 songs.
- Categories present in the data:
  - `ametlikud-laulud`
  - `hümnid`
  - `eestikeelsed-laulud`
  - `võõrkeelsed-laulud`
  - `jõulu--ja-kirikulaulud`
- Search over song title and lyrics.
- Category filtering from the main list.
- Favourites filter.
- Local favourite persistence through `@react-native-async-storage/async-storage`.
- Song detail screen with title, optional author, and lyrics.
- Chord metadata detection in data; 152 songs have `chords: true`.
- Icons for songs with chords and favourites.
- Static theme hook with AsyncStorage-backed settings support.
- Scraper script for pulling song data from `https://sakala.ee/lauluraamat`.
- Basic React Navigation stack:
  - `Cantusbuch`
  - `Song`
  - `ShareModal`
- Some push notification and deep-link wiring exists.

## In Development / Incomplete

- `ShareModal` is only a placeholder: it renders "This is a modal!" and a dismiss button.
- Notification work is experimental:
  - App requests a physical-device push token.
  - Detail screen schedules a local notification after pressing the podcast icon.
  - There is no remote push sending backend.
  - Debug `console.log` statements are still present.
- Deep-link handling is unfinished/fragile:
  - Notification data stores `slug`, not a full URL.
  - `useLinkTo()` is called in `App` before `NavigationContainer` is rendered, which is suspicious for React Navigation context.
  - Link handling should be retested on native devices after the SDK upgrade.
- Chords are only indicated with an icon. The app does not render chord formatting from `formatedLyrics`.
- Android category picker is currently broken: `openCategoryPicker()` creates a `<Picker>` element but does not render or return it.
- Web category picker imports `ActionSheetIOS`, which causes a web build warning because `react-native-web` does not export it.
- Default official-song favourites appear intended, but the current AsyncStorage initialization path can still leave `favourites` empty on first load.
- `useTheme` can persist theme settings, but there is no UI to edit settings.
- `scraper.js` writes `songs.json` at the repo root, while the app reads `assets/songs.json`.
- Many imports are unused or commented-out experiments, especially WebView, Alert, ToastAndroid, StyleSheet in some files, and several visual packages in `package.json`.

## Known Issues Found

- `app.json` references notification assets under `./local/assets/...`, but `local/assets` does not exist.
- `react-native-vector-icons/MaterialCommunityIcons` is imported directly in code, but `react-native-vector-icons` is not listed as a direct dependency. Expo currently brings `@expo/vector-icons`; imports should likely move to `@expo/vector-icons` or the direct package should be added.
- `yarn web` fails in this environment because Corepack resolves Yarn 4.5.0, but the repo has a Yarn v1 lockfile and no `packageManager` field.
- Expo Doctor reports the project targets an old Android API level. Expo SDK 48 is no longer enough for current Google Play submission requirements.
- Expo Doctor reports an invalid nested `@expo/config-plugins@4.1.1`, coming through `@expo/webpack-config@18.0.4`.

## Coding Standards / Tooling Modernization

The project currently has no explicit lint, format, type-check, or test setup. Because this is an Expo / React Native app rather than a Vite web app, the safest modernization path is not exactly the same as a current web-only React project.

Recommended baseline:

- Add TypeScript, or at least migrate new code to TypeScript first. This app has small data and navigation contracts where static types would immediately help.
- Add a formatter/linter gate before doing the Expo SDK upgrade, so upgrade churn is easier to review.
- Add tests around pure logic first: song filtering, favourites initialization, `toggleFavourite`, and scraper parsing/slug generation.
- Add a CI script that runs install, lint/format check, tests, and Expo Doctor.

Testing recommendation:

- Use `jest-expo` plus `@testing-library/react-native` for React Native component and hook tests. Expo's current documentation still presents Jest through `jest-expo` as the supported unit testing path for Expo projects.
- Vitest is a good modern default for Vite/web libraries and pure TypeScript packages, but it is not the lowest-risk default for Expo native component tests because Expo and React Native have established Jest presets/mocks.
- If the scraper is split into a separate pure Node package/module, Vitest would be a reasonable choice there.

Linting/formatting recommendation:

- Biome is a strong candidate for formatting and basic JavaScript/TypeScript linting. It can replace most Prettier usage and some ESLint usage.
- ESLint is still worth considering if the app needs React Native, React Hooks, accessibility, import, or navigation-specific lint rules that Biome does not cover as deeply.
- Practical option: start with Biome for format/check and add ESLint only for rules Biome cannot cover.

Package manager recommendation:

- Pick one package manager and pin it in `package.json` with `packageManager`.
- Since this repo has a Yarn v1 lockfile but modern Corepack runs Yarn 4 by default here, either migrate deliberately to modern Yarn/pnpm/npm or pin Yarn classic with `packageManager: "yarn@1.22.22"`.

Documentation sources checked:

- Expo unit testing guide: `https://docs.expo.dev/develop/unit-testing/`
- Jest React Native guide: `https://jestjs.io/docs/tutorial-react-native`
- Vitest docs: `https://main.vitest.dev/`
- Biome docs: `https://biomejs.dev/`

## Dependency Status

Checked with `npm outdated --json --long` on 2026-05-14. `wanted` means the newest version allowed by the current `package.json` range; `latest` means npm's latest published version.

| Package | Installed | Wanted | Latest | Type |
| --- | ---: | ---: | ---: | --- |
| `@babel/core` | 7.21.8 | 7.29.0 | 7.29.0 | dev |
| `@expo-google-fonts/inter` | 0.2.3 | 0.2.3 | 0.4.2 | runtime |
| `@expo-google-fonts/poppins` | 0.2.3 | 0.2.3 | 0.4.1 | runtime |
| `@expo/webpack-config` | 18.0.4 | 18.1.4 | 19.0.1 | runtime |
| `@react-native-async-storage/async-storage` | 1.17.11 | 1.17.11 | 3.0.2 | runtime |
| `@react-native-picker/picker` | 2.4.8 | 2.4.8 | 2.11.4 | runtime |
| `@react-navigation/native` | 6.1.6 | 6.1.18 | 7.2.4 | runtime |
| `@react-navigation/native-stack` | 6.9.12 | 6.11.0 | 7.15.1 | runtime |
| `cheerio` | 1.0.0-rc.12 | 1.2.0 | 1.2.0 | runtime |
| `expo` | 48.0.16 | 48.0.21 | 55.0.24 | runtime |
| `expo-device` | 5.2.1 | 5.2.1 | 55.0.17 | runtime |
| `expo-font` | 11.1.1 | 11.1.1 | 55.0.7 | runtime |
| `expo-notifications` | 0.18.1 | 0.18.1 | 55.0.23 | runtime |
| `expo-splash-screen` | 0.18.2 | 0.18.2 | 55.0.21 | runtime |
| `expo-status-bar` | 1.4.4 | 1.4.4 | 55.0.6 | runtime |
| `react` | 18.2.0 | 18.2.0 | 19.2.6 | runtime |
| `react-dom` | 18.2.0 | 18.2.0 | 19.2.6 | runtime |
| `react-native` | 0.71.14 | 0.71.14 | 0.85.3 | runtime |
| `react-native-linear-gradient` | 2.6.2 | 2.8.3 | 2.8.3 | runtime |
| `react-native-safe-area-context` | 4.5.0 | 4.5.0 | 5.7.0 | runtime |
| `react-native-screens` | 3.20.0 | 3.20.0 | 4.25.0 | runtime |
| `react-native-web` | 0.18.12 | 0.18.12 | 0.21.2 | runtime |
| `react-native-webview` | 11.26.0 | 11.26.0 | 13.16.1 | runtime |

Packages that are already at their latest published npm version:

- `react-native-inset-shadow@1.0.3`
- `react-native-neumorphic@0.0.0-development`
- `react-native-neumorphism@0.1.5`

Additional dependency cleanup candidates:

- `react-native-inset-shadow`, `react-native-linear-gradient`, `react-native-neumorphic`, and `react-native-neumorphism` are listed but not currently used in source files.
- `react-native-webview` is imported in `SongItem.js`, but the WebView rendering block is commented out.
- `@expo/webpack-config` is usually not needed in newer Expo web setups and is also the source of the nested old `@expo/config-plugins` warning.

## Local Setup

Recommended path for the current repo state:

```sh
npm install
npm run web
```

Then open:

```text
http://localhost:19006
```

Other available scripts:

```sh
npm start
npm run android
npm run ios
npm run web
```

Native-device notes:

- For iOS simulator: install Xcode, then run `npm run ios`.
- For Android emulator: install Android Studio and an emulator, then run `npm run android`.
- For a physical device: install Expo Go, run `npm start`, and scan the QR code.
- Push token code only works on a physical device; simulator/web will alert or behave differently.

Yarn note:

```sh
yarn web
```

failed in this environment because Corepack used Yarn 4 against the Yarn v1 lockfile. If Yarn is preferred, pin classic Yarn first or add a `packageManager` field:

```sh
corepack prepare yarn@1.22.22 --activate
yarn install
yarn web
```

## Verification Performed

- `npm ls --depth=0` completed and listed installed top-level packages.
- `npm outdated --json --long` completed and produced the dependency table above.
- `npx expo install --check` reported dependencies are up to date for the currently installed Expo SDK 48.
- `npx expo-doctor` ran 15 checks: 13 passed, 2 failed.
- `npm run web` started Metro/Webpack successfully and served web at `http://localhost:19006`.
- Web compile warning observed: `ActionSheetIOS` is not exported by `react-native-web`.
- `yarn web` failed due to the Yarn v1/Yarn 4 mismatch described above.

## Suggested Finish Plan

1. Decide whether to keep Expo managed workflow and upgrade to the latest Expo SDK.
2. Remove unused packages and add/fix the icon dependency.
3. Replace or finish the category picker with platform-appropriate UI.
4. Fix first-run favourites initialization.
5. Remove debug logs and unused imports.
6. Decide what "share" should mean, then implement or remove `ShareModal`.
7. Decide whether notifications are required. If yes, split local reminder behavior from real remote push behavior.
8. Render chords/formatted lyrics if chord songs are a key feature.
9. Move scraper output to `assets/songs.json` or make the path configurable.
10. Add a small test/lint setup before the SDK upgrade so regressions are easier to catch.
11. Add `packageManager`, test, lint, format, and doctor scripts to make local and CI workflows deterministic.
