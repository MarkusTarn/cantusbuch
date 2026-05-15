# Cantusbuch Project Status

Last reviewed: 2026-05-15

## Summary

Cantusbuch is an Expo / React Native songbook app. It loads a static song catalog from `assets/songs.json`, shows searchable and filterable song lists, opens individual song detail pages, and stores favourites locally with AsyncStorage.

The project has now been upgraded from Expo SDK 48 to Expo SDK 55 using the managed Expo/CNG workflow. Expo Doctor passes, the web bundle compiles, and the app renders locally on web. Nearby song broadcast now has a local native Expo module implementation for foreground same-network delivery.

## Current Stack

- Expo SDK: `55.0.x`
- React: `19.2.0`
- React Native: `0.83.6`
- React Native Web: `0.21.2`
- Navigation: React Navigation native stack v7
- Data source: bundled JSON in `assets/songs.json`
- Package manager: npm, pinned with `packageManager: "npm@11.6.2"`
- Lockfile: `package-lock.json`
- TypeScript: configured with `tsconfig.json`; `App.tsx`, song domain logic, song data types, hook return types, and navigation params are typed.
- Testing: Jest Expo is configured with focused suites for song filtering, chord parsing/transposition, and broadcast state.
- Native build workflow: Expo development builds with `expo-dev-client` and `eas.json`.
- CI config: not configured yet.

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
- Chord songs render in a transposable monospace chord-sheet view.
- Icons for songs with chords and favourites through `@expo/vector-icons`.
- Static theme hook with AsyncStorage-backed settings support.
- Scraper script for pulling song data from `https://sakala.ee/lauluraamat`.
- Basic React Navigation stack:
  - `Cantusbuch`
  - `Song`
- Native-only push notification registration and local notification scheduling.
- Native-only nearby song broadcast from song detail using the local `cantusbuch-proximity` Expo module.
- Foreground receiver prompts for active broadcasts:
  - global toast queue on any screen
  - active broadcast section at the top of the song list
  - explicit Open and Dismiss actions

## Upgrade Changes Completed

- Upgraded Expo from SDK 48 to SDK 55.
- Aligned Expo-managed native dependencies with `npx expo install --fix`.
- Upgraded independent packages to current npm latest where safe:
  - `@babel/core`
  - `@expo-google-fonts/inter`
  - `@expo-google-fonts/poppins`
  - `@react-navigation/native`
  - `@react-navigation/native-stack`
  - `cheerio`
- Removed unused/stale packages:
  - `@expo/webpack-config`
  - `react-native-inset-shadow`
  - `react-native-linear-gradient`
  - `react-native-neumorphic`
  - `react-native-neumorphism`
  - `react-native-webview`
- Switched icon imports from direct `react-native-vector-icons` paths to `@expo/vector-icons`.
- Removed stale notification asset paths from `app.json`.
- Removed Yarn v1 lockfile and added npm lockfile.
- Fixed the web category picker path so it no longer imports iOS-only `ActionSheetIOS` for web.
- Removed the old debug push-token text from the rendered UI.
- Skipped push-token registration on web to avoid browser alerts.
- Added Expo ESLint, TypeScript, and Jest Expo foundation tooling.
- Added a local Expo native module package at `modules/cantusbuch-proximity` for foreground nearby song broadcast.
- Added iOS local-network usage text and Android network permissions for nearby broadcast.
- Moved song filtering/categories and the songs hook into typed `src/features/songs` modules.
- Moved song screens, root navigation, notifications, shared empty state UI, and theme hook into `src/`.
- Added empty-state handling for song list filters with no matches.
- Added a not-found state for unknown song slugs.

## Still In Development / Incomplete

- Notification behavior is still experimental:
  - Local notification scheduling exists on song detail.
  - There is no remote push backend.
  - Physical iOS/Android broadcast delivery still needs real-device testing with development builds.
- Nearby broadcast v1 uses same Wi-Fi/hotspot UDP broadcast while the app is open. Peer-to-peer Bluetooth/proximity without shared network is not implemented yet.
- `useTheme` can persist theme settings, but there is no UI to edit settings.
- `scraper.js` writes `songs.json` at the repo root, while the app reads `assets/songs.json`.
- No formatter or CI scripts are configured. Prettier and Biome are intentionally not configured.

## Dependency Status

`npx expo install --check` reports dependencies are up to date for Expo SDK 55.

`npm outdated` still reports some packages because npm compares against global latest rather than Expo's compatibility matrix. These should stay on Expo-compatible versions unless Expo itself moves:

| Package | Installed | npm latest | Reason not upgraded |
| --- | ---: | ---: | --- |
| `@react-native-async-storage/async-storage` | 2.2.0 | 3.0.2 | Expo SDK 55 expects 2.2.0 |
| `react` | 19.2.0 | 19.2.6 | Expo SDK 55 expects 19.2.0 |
| `react-dom` | 19.2.0 | 19.2.6 | Expo SDK 55 expects 19.2.0 |
| `react-native` | 0.83.6 | 0.85.3 | Expo SDK 55 expects 0.83.6 |
| `react-native-safe-area-context` | 5.6.2 | 5.7.0 | Expo SDK 55 expects ~5.6.2 |
| `react-native-screens` | 4.23.0 | 4.25.0 | Expo SDK 55 expects ~4.23.0 |

`npm audit fix` was run. Remaining audit result:

- 4 moderate vulnerabilities remain through Expo's transitive `@expo/metro-config` / `postcss` path.
- 5 low vulnerabilities remain through `jest-expo` / `jest-environment-jsdom` / `jsdom` / `http-proxy-agent` / `@tootallnate/once`.
- `npm audit fix --force` is not recommended because npm proposes incompatible major downgrades (`expo@49.0.23` and `jest-expo@47.0.1`), which would undo the SDK 55 upgrade.

## Coding Standards / Tooling Modernization

Current baseline:

- TypeScript is configured and checks the project with `npm run typecheck`.
- Expo ESLint is configured and checks the project with `npm run lint`.
- Jest Expo is configured and runs with `npm test`.
- The combined local gate is `npm run check`.
- A future CI script should run install, `npm run check`, and any build-specific checks.

Testing recommendation:

- Continue with `jest-expo` for app tests.
- Add `@testing-library/react-native` when component/hook rendering tests are added.
- Vitest is a good modern default for Vite/web libraries and pure TypeScript packages, but it is not the lowest-risk default for Expo native component tests because Expo and React Native have established Jest presets/mocks.
- If the scraper is split into a separate pure Node module, Vitest would be reasonable there.

Linting/formatting recommendation:

- Use Expo's ESLint setup as the baseline. It is better aligned with Expo / React Native than Biome for this app.
- Do not add Biome unless the project later needs a faster formatter/linter and the overlap with ESLint is worth the extra tool.
- Prettier is intentionally not configured.

## Recommended Project Structure

The current structure is acceptable for a prototype, but it mixes screens, data logic, hooks, scraper code, and app bootstrap at the repo root. A cleaner structure for this app should be feature-oriented while staying small.

Recommended target:

```text
.
├── App.tsx
├── app.json
├── package.json
├── assets/
│   ├── songs.json
│   └── images...
├── src/
│   ├── components/
│   │   ├── IconButton.tsx
│   │   ├── EmptyState.tsx
│   │   └── SearchInput.tsx
│   ├── features/
│   │   ├── broadcasts/
│   │   │   ├── ActiveBroadcastList.tsx
│   │   │   ├── BroadcastContext.tsx
│   │   │   ├── BroadcastToast.tsx
│   │   │   ├── broadcastState.ts
│   │   │   ├── broadcastTypes.ts
│   │   │   └── proximityTransport.ts
│   │   └── songs/
│   │       ├── SongListScreen.tsx
│   │       ├── SongDetailScreen.tsx
│   │       ├── chords.ts
│   │       ├── songCategories.ts
│   │       ├── songFilters.ts
│   │       ├── songTypes.ts
│   │       └── useSongs.ts
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   └── types.ts
│   ├── notifications/
│   │   └── notifications.ts
│   ├── theme/
│   │   ├── theme.ts
│   │   └── useTheme.ts
│   └── storage/
│       └── keys.ts
├── scripts/
│   └── scrapeSongs.ts
├── modules/
│   └── cantusbuch-proximity/
│       ├── android/
│       ├── ios/
│       ├── src/
│       └── expo-module.config.json
└── __tests__/
    ├── broadcastState.test.ts
    ├── chords.test.ts
    ├── songFilters.test.ts
    └── scraper.test.ts
```

Structure principles:

- Keep `App.tsx` thin: it should mostly render the root navigation/container.
- Treat songs as the main feature and colocate song screens, filtering logic, categories, song-specific hooks, and song-specific types under `src/features/songs`.
- Keep nearby broadcast UI, state transitions, transport adapter, and types under `src/features/broadcasts`.
- Put reusable UI in `src/components`, but avoid creating generic components until duplication appears.
- Keep feature-specific types next to their feature, such as `src/features/songs/songTypes.ts`.
- Keep cross-cutting app contracts in small shared modules, such as `src/navigation/types.ts`.
- Move notification registration/scheduling out of `App.tsx` into `src/notifications`.
- Keep custom native code under `modules/cantusbuch-proximity` while using Expo managed/CNG development builds.
- Move scraper code out of the runtime app surface into `scripts`.
- Keep pure logic, such as song filtering and slug generation, separate from React components so it can be tested cheaply.
- Do not migrate to Expo Router unless routing needs grow. The current React Navigation stack is enough for this app.

## Local Setup

Recommended path:

```sh
npm install
npm run web
```

Current Expo web URL during verification:

```text
http://localhost:8081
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
- For native broadcast development, use a development build, not Expo Go:
  - Local iOS dev build: `npm run dev:ios`
  - Local Android dev build: `npm run dev:android`
  - EAS iOS development build: `npm run build:development:ios`
  - EAS Android development build: `npm run build:development:android`
- For songbook-only testing without native broadcast, Expo Go/web can still be used with `npm start` or `npm run web`.
- Push-token code runs only on native platforms now.

## Verification Performed

- `npm install` completed with the new package set.
- `npx expo install --check` passed.
- `npx expo-doctor` passed: 18/18 checks.
- `npm ls --depth=0` completed and listed installed top-level packages.
- `npm outdated --json --long` completed; remaining entries are Expo-compatible pins listed above.
- `npm audit --audit-level=low --json` completed; remaining audit issues are the Expo/Metro and Jest/JSDOM transitive advisories described above.
- `npm run check` passed: lint, typecheck, Jest, Expo dependency validation, and Expo Doctor.
- `npx expo-modules-autolinking verify --platform all` passed.
- `npx expo-modules-autolinking search --platform android --json` finds `cantusbuch-proximity`.
- `npx expo-modules-autolinking search --platform apple --json` finds `cantusbuch-proximity`.
- `npm run web` started Metro successfully after the `App.tsx` rename.
- Web bundle compiled successfully.
- Playwright screenshot smoke test rendered the song list at `http://localhost:8081`.
- Playwright screenshot smoke test verified the unknown-song fallback at `http://localhost:8081/not-a-real-song`.

## Actionable Finish Tasklist

Status legend: `Done`, `Ready`, `Blocked`, `Later`.

### Foundation

| Status | Task | Acceptance check |
| --- | --- | --- |
| Done | Upgrade to Expo SDK 55 and align native dependencies. | `npx expo-doctor` passes and `npx expo install --check` reports dependencies are up to date. |
| Done | Move package management to one tool. | `packageManager` is set to npm, `package-lock.json` exists, and `yarn.lock` is removed. |
| Done | Add project scripts for quality gates. | `package.json` has `lint`, `doctor`, and `check` scripts. |
| Done | Add Expo-compatible ESLint baseline. | `eslint.config.js` extends `eslint-config-expo/flat`, `npm run lint` passes, and no Prettier/Biome config is present. |
| Done | Add Expo-compatible tests. | `npm test` runs through `jest-expo` and the `songFilters` suite passes. |
| Done | Add TypeScript. | Song data, hook returns, and navigation params have types; `npm run typecheck` passes. |

### App Behavior

| Status | Task | Acceptance check |
| --- | --- | --- |
| Done | Fix first-run favourites initialization. | Fresh install/storage reset marks official songs as favourites without needing an app restart. |
| Done | Extract song filtering into testable logic. | Search, category, chord, and favourites filtering are covered by unit tests. |
| Done | Harden `useSongs`. | Hook has no debug logs, handles missing/corrupt AsyncStorage data, and does not depend on stale `songs` state when favourites change. |
| Done | Add empty states. | Search/category combinations with no matches show a clear empty state instead of a blank list. |
| Done | Fix detail route failure cases. | Opening an unknown slug shows a fallback/not-found state instead of destructuring `undefined`. |
| Done | Refactor to a feature-oriented `src/` structure. | `App.tsx` is thin, song logic lives under `src/features/songs`, notification logic is isolated, and lint/check still pass. |

### Product Decisions

| Status | Task | Acceptance check |
| --- | --- | --- |
| Done | Decide what "share" means. | Share means a nearby song broadcast: iOS/Android users with the app installed receive the song title and can open the broadcasted song lyrics. |
| Done | Decide whether notifications are a core feature. | Notifications/prompts are core to nearby song broadcast. First version is foreground-only: nearby devices must have Cantusbuch open to receive the broadcast. |
| Done | Decide platform reach for nearby broadcast. | Nearby broadcast must be cross-platform: iOS users can broadcast to Android users and Android users can broadcast to iOS users while apps are open. |
| Done | Decide network requirement for nearby broadcast. | Broadcast must work offline/local-network-only without an internet backend. V1 uses a custom same-network UDP broadcast protocol. |
| Done | Decide what "nearby" means. | Nearby means same Wi-Fi/hotspot or peer-to-peer physical proximity/Bluetooth when feasible. Same-network support is the first shippable path; proximity/Bluetooth remains part of the target. |
| Done | Decide broadcast session UX. | Use open receive mode for aligned in-room singing: when Cantusbuch is open, devices listen for the song leader's broadcast without joining a room/code first. |
| Done | Decide receiver interaction. | Receiving devices show the broadcast first with song title and Open/Dismiss actions; they do not auto-navigate without user confirmation. |
| Done | Decide broadcast message content. | Broadcast prompt uses song title only, with no custom leader message UI for v1. |
| Done | Decide who can broadcast. | Anyone with the app open can broadcast; no leader mode, admin role, or permission setup for v1. |
| Done | Decide broadcast button placement. | Broadcast/share button appears on the song detail screen only; no row-level broadcast action in the song list for v1. |
| Done | Decide sender feedback. | Sender stays on the current song detail screen and sees a short confirmation that the broadcast was sent. |
| Done | Decide sender self-receive behavior. | Sender does not receive or display their own broadcast in active broadcasts; sender only sees the sent confirmation. |
| Done | Decide sender identity display. | Receiver prompt does not show sender name/device name in v1; it shows the song title only. |
| Done | Decide receiver prompt expiry. | Received broadcast entries stay active for up to 5 minutes unless dismissed sooner. Opening does not remove the active entry. |
| Done | Decide multiple-broadcast behavior. | Multiple received broadcasts are queued instead of replacing or ignoring earlier prompts. |
| Done | Decide active-broadcast list UI. | All active broadcasts are accessible from a temporary top section on the song list screen, visible only while active broadcasts exist; entries expire after 5 minutes or when dismissed. |
| Done | Decide global broadcast toast UI. | A toast-like banner appears on screen for each received broadcast regardless of current screen. If multiple broadcasts arrive at nearly the same time, toast notifications are queued and shown one at a time. |
| Done | Decide toast actions. | Broadcast toast shows explicit Open and Dismiss actions. |
| Done | Decide broadcast lifecycle after opening. | Opening a broadcast does not remove it from the active broadcast list; it remains until 5-minute expiry or explicit dismiss. |
| Done | Decide dismiss behavior. | Dismissing a broadcast removes all active broadcasts for the same song. |
| Done | Decide duplicate broadcast handling. | If a song already has an active broadcast, additional broadcasts for the same song do not create another toast/list notification. After the user opens or dismisses it, the same song is not notified again until that active broadcast window has expired. |
| Done | Decide post-dismiss suppression. | Dismissed songs remain suppressed until the original 5-minute active window expires; they are not immediately eligible for another toast/list entry. |
| Done | Choose cross-platform foreground transport. | Build a custom native proximity module. It must satisfy cross-platform iOS/Android delivery; wrapping iOS Multipeer and Android Nearby separately is not enough unless a shared cross-platform transport/protocol is also implemented. |
| Done | Decide native build workflow. | Stay in Expo managed/CNG workflow but use Expo development builds for custom native proximity module support; do not move to bare React Native unless required later. |
| Done | Decide proximity module packaging. | Build the custom native proximity module inside this app repo first; extract to a reusable package only if it becomes stable and generally useful. |
| Done | Decide development-build setup. | Add Expo development-build setup as part of implementation planning: `expo-dev-client`, `eas.json`, and native build/run scripts are expected before custom proximity module work. |
| Done | Decide web behavior. | Keep web support as a songbook, but hide native nearby-broadcast features on web. |
| Done | Decide broadcast failure UX. | Show a simple failure toast first, with optional details/help for permissions, Wi-Fi/Bluetooth, or unavailable nearby transport. |
| Done | Decide sender delivery feedback. | Sender only sees a simple "Broadcast sent" confirmation in v1; no receiver count, delivery list, or acknowledgements. |

### Broadcast Implementation Tasks

| Status | Task | Acceptance check |
| --- | --- | --- |
| Done | Remove or implement `ShareModal` after the broadcast decision. | Placeholder modal route was removed. |
| Done | Split notification code from app bootstrap. | Notification registration/scheduling/linking lives in `src/notifications`. |
| Done | Add development-build setup. | `expo-dev-client`, `eas.json`, and native build/run scripts exist. |
| Done | Define native proximity module API. | TypeScript interface exists for start/stop listening, broadcast song, receive broadcast, and transport availability/errors. |
| Done | Implement active broadcast state model. | Active broadcasts expire after 5 minutes, duplicate songs are suppressed during the active window, and dismiss suppresses the song until expiry. |
| Done | Implement active broadcast list on song list. | Active broadcasts appear in a top section only when present, with Open/Dismiss actions. |
| Done | Implement global broadcast toast queue. | Incoming broadcasts show Open/Dismiss toasts on any screen, one at a time. |
| Done | Hide broadcast UI on web. | Web keeps songbook behavior and does not show native broadcast actions. |
| Done | Implement native foreground proximity transport. | Local `cantusbuch-proximity` Expo module exists for iOS and Android, autolinks successfully, listens while the app is open, and sends song slug/title over same-network UDP broadcast. |
| Ready | Validate native foreground broadcast behavior on devices. | Requires physical-device testing between iOS-to-iOS, Android-to-Android, iOS-to-Android, and Android-to-iOS with development builds installed and the app open. |

### Song Content

| Status | Task | Acceptance check |
| --- | --- | --- |
| Done | Decide whether chord rendering is required. | Full chord parsing and transposition is required for v1. |
| Done | Render formatted lyrics/chords if required. | Chord songs render in a monospace chord-sheet view with transpose up/down/reset controls. |
| Done | Normalize song data shape. | `assets/songs.json` omits `bookmarked`; official songs are derived from `ametlikud-laulud` and favourited by default on first run. |
| Ready | Review category labels/slugs. | UI labels and JSON category values are documented in one place. |

### Scraper

| Status | Task | Acceptance check |
| --- | --- | --- |
| Ready | Make scraper output path explicit. | `npm run scrape` writes to `assets/songs.json` or to a documented output path argument. |
| Ready | Split scraper parsing from network/file IO. | Slug generation and HTML parsing can be unit-tested without fetching `sakala.ee`. |
| Ready | Add scraper safety checks. | Scraper fails loudly if song count/category count changes unexpectedly. |

### UX / UI

| Status | Task | Acceptance check |
| --- | --- | --- |
| Ready | Clean remaining commented/debug code. | App source has no obsolete commented blocks or development-only logs. |
| Ready | Improve web layout polish. | The web view no longer stretches mobile UI awkwardly across desktop width. |
| Ready | Confirm picker behavior per platform. | Category picker works on web, Android, and iOS without warnings. |
| Ready | Add basic accessibility labels. | Search, favourite toggle, category picker, and song action buttons have useful labels. |

### Release Readiness

| Status | Task | Acceptance check |
| --- | --- | --- |
| Done | Add EAS config if native builds are planned. | `eas.json` exists with development/preview/production profiles. |
| Ready | Add CI. | CI runs install, check, test, `npx expo install --check`, and `npx expo-doctor`. |
| Later | Re-check npm audit after Expo publishes a patched Metro/PostCSS path. | `npm audit --audit-level=moderate` passes without forcing an Expo downgrade. |
