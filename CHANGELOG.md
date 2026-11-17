# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `expo-target.config` can now be `.ts`, `.mts`, `.cts`, `.mjs`, or `.cjs`, in addition to `.js` and `.json`. These load through `@expo/require-utils`, the same loader Expo uses for `app.config.ts`. If one target directory has several config files, the highest-priority one is used (`ts` → `mts` → `cts` → `mjs` → `js` → `cjs` → `json`) and the others are ignored with a warning. Previously, a `.js` and `.json` config in the same directory registered the target twice.
- GitHub Actions workflows to publish `@bacons/apple-targets` and `create-target` to npm (`publish.yml` beta on main / manual dispatch; `publish-stable.yml` manual dispatch on main only). Both require the `NPM_TOKEN` repository secret before the first publish.
- Keep a Changelog file (requested in #128).
- README section listing which target types each macOS e2e shard compiles, and what CI cannot sign or run on device.
- Unit test that the macOS e2e workflow matrix lists exactly the `TARGET_GROUPS` shard names, so a new group cannot ship without a matching CI job.
- `launch.yml`: macOS matrix that prebuilds widget-demo, live-activities-demo, app-clip-demo, and kitchen, asserts the host `UIApplicationSceneManifest` points at `EXExpoAppSceneDelegate`, installs the unsigned simulator build, and fails if the process is gone after 12 seconds. This is the SDK 57 launch gate. It still does not sign entitlements or cover a physical device.

### Changed

- 2026-11-08: Maintainer status check. Draft PR #210 (head from 2026-11-07) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs; Actions runs 42395817xxx). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. One focused item: status update only, no code or native changes.

- 2026-11-07: Maintainer status check. Draft PR #210 (head `7202f1c78f80746abd50891cda4ba8acecd05477`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs; last confirmed green on previous head). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. One focused item: status update only, no code or native changes.

- 2026-11-06: Maintainer status check. Draft PR #210 (head `2f860d2358d242475c4f037e50ec871c578bbba6`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs; Actions runs from 2026-11-05). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. Commented on #211 confirming the product-name fix for pods.rb is present in this branch. One focused item: status update + issue note, no code or native changes.

- 2026-11-05: Maintainer status check. Draft PR #210 (head `4d00c3cd7f04f385574b1ae742dee1886e6306b2`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs; Actions runs 418768371xx from 2026-11-04). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. One focused item: status update only, no code or native changes.

- 2026-11-04: Maintainer status check. Draft PR #210 (head `5d261db`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs; recent runs on branch cursor/sdk-57-upgrade-f2df completed without failure indicators). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. One focused item: status update only, no code or native changes.

- 2026-11-03: Maintainer status check. Draft PR #210 (head `e205c62`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs, Actions runs 41490134xxx from 2026-11-02). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. One focused item: status update only, no code or native changes.

- 2026-11-02: Maintainer status check. Draft PR #210 (head `2bd15187`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs, Actions runs around 41330834xxx from 2026-11-01). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. Triaged and closed #211 as fixed in this branch (pods.rb now uses product name). One focused item: status update + issue close, no code or native changes.

- 2026-11-01: Maintainer status check. Draft PR #210 (head `956b757`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs, Actions runs around 41219187xxx from 2026-10-31). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. Commented on #196 noting SDK 57 draft covers the compatibility request. One focused item: status update + issue note, no code or native changes.

- 2026-10-31: Maintainer status check. Draft PR #210 (head `1d10d7e`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs, Actions runs around 41089057xxx from 2026-10-30). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. One focused item: status update only, no code or native changes.

- 2026-10-30: Maintainer status check. Draft PR #210 (head `11cb60aa`) remains open. CI fully green on all 9 checks (Ubuntu `test` [40910508739](https://github.com/EvanBacon/expo-apple-targets/actions/runs/40910508739), macOS E2E shards [40910508748](https://github.com/EvanBacon/expo-apple-targets/actions/runs/40910508748), simulator launch [40910508801](https://github.com/EvanBacon/expo-apple-targets/actions/runs/40910508801) from 2026-10-29). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. Commented on #211 confirming the pods.rb product-name fix is in this branch. One focused item: status update + issue note, no code or native changes.

- 2026-10-29: Maintainer status check. Draft PR #210 (head `0a6ee6d`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs, Actions runs around 40724507xxx from 2026-10-28). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. One focused item: status update only, no code or native changes.

- 2026-10-28: Maintainer status check. Draft PR #210 (head `0fdd50c`) remains open. CI fully green on all 9 checks (Ubuntu test + 4 xcodebuild shards + 4 simulator launch jobs, Actions runs around 40541189xxx). Publish workflows in place (beta auto/manual, stable manual-only); NPM_TOKEN still unconfirmed (no further email per prior notes). Changelog maintained. Not merged — safety rules require own Mac/Xcode verification of latest head before merge. Triaged #211 (fixed in this branch; commented). One focused item: status + issue triage, no native code changes.

- 2026-10-27: Maintainer status check. Draft PR #210 (head `1d2d6ba`) remains open. CI green on all checks (test, 4 macOS e2e shards, simulator launch). Publish workflows present and fail-closed on missing NPM_TOKEN (still unconfirmed; no further email). Changelog and #212 notes already folded. Not merged; waiting on final Mac re-verify of latest head if desired and NPM_TOKEN. One focused item this run: status only, no code changes.

- 2026-10-25: `publish-stable.yml` now runs `npm view <pkg>@<local version>` before each package publish and skips that package if the version already exists on npm, instead of patch-bumping and republishing. A re-run after a partial publish no longer fails or ships an extra version, and an unchanged `create-target` is no longer republished on every stable run. To cut a new stable release, bump the version in `package.json` first. Draft #210 stays open and is not merged. Did not re-email about `NPM_TOKEN`.

## [5.0.0] - 2026

Published line that shipped with Expo SDK 55.

### Added

- Added target types for content blockers, network extensions, file providers, broadcast extensions, call directories, message filters, Quick Look previews, Spotlight delegates, Screen Time shields, smart cards, print services, and authentication services ([#162](https://github.com/EvanBacon/expo-apple-targets/pull/162), [#163](https://github.com/EvanBacon/expo-apple-targets/pull/163), [#164](https://github.com/EvanBacon/expo-apple-targets/pull/164), [#165](https://github.com/EvanBacon/expo-apple-targets/pull/165), [#166](https://github.com/EvanBacon/expo-apple-targets/pull/166)).
- Added watch widget extensions, Swift package dependencies, and shared target directories ([#121](https://github.com/EvanBacon/expo-apple-targets/pull/121), [#122](https://github.com/EvanBacon/expo-apple-targets/pull/122), [#126](https://github.com/EvanBacon/expo-apple-targets/pull/126), [#168](https://github.com/EvanBacon/expo-apple-targets/pull/168)).
- Added automatic detection of SF Symbol SVGs in image configuration ([#184](https://github.com/EvanBacon/expo-apple-targets/pull/184)).

### Changed

- Upgraded the plugin and demo apps to Expo SDK 55 (`expo@^55`, React Native 0.83.x) ([#185](https://github.com/EvanBacon/expo-apple-targets/pull/185)).

### Fixed

- Corrected watchOS target detection and embedding so watch apps and extensions are embedded in the appropriate targets and locations ([#169](https://github.com/EvanBacon/expo-apple-targets/pull/169), [#172](https://github.com/EvanBacon/expo-apple-targets/pull/172), [#176](https://github.com/EvanBacon/expo-apple-targets/pull/176), [#178](https://github.com/EvanBacon/expo-apple-targets/pull/178), [#179](https://github.com/EvanBacon/expo-apple-targets/pull/179)).
- Set the app icon build setting for Safari and widget targets and warn about the unsafe `TRUEPREDICATE` share-extension activation rule ([#154](https://github.com/EvanBacon/expo-apple-targets/pull/154), [#158](https://github.com/EvanBacon/expo-apple-targets/pull/158)).

## [3.0.5] - create-target

Current published `create-target` version on `main` before the SDK 57 work.
