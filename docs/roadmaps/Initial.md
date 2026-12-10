# Sort Wars: initial roadmap

## Goal

Turn the existing two-team, pass-the-phone prototype into a complete, replayable Android game ready for an initial Play Store release.

The current game has configurable team setup, randomly selected questions, alternating turns, rebounds, handoffs, scoring, a results screen, and local in-progress match saves.

## Product direction

- Keep the game playable offline, without accounts or a backend for the initial release.
- Preserve the competitive editorial visual identity: clear typography, restrained color, and a game-like feel without a generic dashboard.
- Keep the existing six-round, untimed rules as the starting configuration unless a new rule is explicitly chosen.
- Treat the phases below as dependency order, not a calendar. Test each feature as it is built; polish and device testing continue throughout.

## 1. Define configurable match rules

**Outcome:** A clear contract for creating and playing a match, before building settings controls. See [match rules](../MatchRules.md) for decisions and acceptance cases.

- [x] Define match configuration: team names, number of rounds, optional time limit, and question selection.
- [x] Choose supported round counts and defaults, constrained by the number of eligible questions.
- [x] Decide whether the time limit applies to each team turn or the whole round, and how rebounds affect it. Include an untimed option.
- [x] Define what happens when time expires with an incomplete answer, and how pausing, backgrounding, and returning to the app affect the timer.
- [x] Define how alternating starting teams, three-turn maximum, locked answers, scoring, early completion, and ties work for every supported match length.
- [x] Define what can be changed before a match and what remains fixed once it starts.
- [x] Document the chosen rules and acceptance cases before implementation.

## 2. Build the question foundation

**Depends on:** Phase 1's configuration and rule decisions.

**Outcome:** Matches can draw valid, varied questions rather than relying on the same six in the same order.

- [x] Define question metadata for categories, difficulty, sources, and any facts that need periodic review.
- [x] Create a process for writing, fact-checking, and maintaining questions; avoid answer text that reveals the ordering.
- [x] Expand the question bank across suitable topics and difficulties.
- [x] Validate unique IDs, six distinct answers, complete ordering, and required metadata.
- [x] Select questions without repetition within a match, respecting chosen settings and the available bank.
- [x] Decide how to reduce repetition across consecutive matches and handle insufficient eligible questions without silently changing settings.
- [x] Test selection, validation, and insufficient-content cases.

The game now selects from the bank. See [question bank guidance](../Questions.md).

## 3. Make the game engine configurable

**Depends on:** Phases 1 and 2.

**Outcome:** The existing game flow follows a match's selected configuration reliably.

- [x] Store match configuration and the selected questions with the match instead of relying on fixed globals.
- [x] Support the chosen round counts while preserving alternating starters, rebounds, scoring, early completion, and final results.
- [x] Implement the chosen timer behavior, including handoffs, expiry, backgrounding, and incomplete answers; untimed matches must still work.
- [x] Ensure turn submission and timeout cannot score or advance the same turn twice.
- [x] Update round, turn, and question progress to reflect the actual match.
- [x] Add focused rule and full-match tests for configuration, timers, transitions, and edge cases.

Local match restoration is implemented in phase 5; physical Android verification remains.

## 4. Create the app and match-setup experience

**Depends on:** Phase 3 for working match options.

**Outcome:** Players can navigate the app and create a match that reflects their choices.

- [x] Provide home paths to create a match, resume a saved match, and learn the basic rules.
- [x] Add access to app settings when actual preferences are introduced in phase 5.
- [x] Build a match-creation flow for team names, round count, time limit, and available question options.
- [x] Show understandable defaults, validate choices, and explain unavailable combinations before starting.
- [x] Summarize match settings before play; keep the flow quick for a group passing one phone.
- [x] Update the handoff, gameplay, and results screens to communicate the selected rules and progress.
- [x] Add a rematch flow that retains appropriate settings and selects fresh questions where possible.

## 5. Persistence and app settings

**Depends on:** Stable match and navigation state from phases 3 and 4.

**Outcome:** Players can leave and return without unexpectedly losing a game or their preferences.

- [x] Save and restore an in-progress match, including its configuration, selected questions, turn phase, locked answers, and timer state.
- [x] Offer an explicit choice to resume or discard an interrupted match, and confirm before abandoning one.
- [x] Persist a relevant preference and provide a way to change it: system, light, or dark appearance. Sound and haptics preferences belong with those features in phase 6.
- [x] Define and test recovery from missing, outdated, or invalid saved data.
- [ ] Verify app backgrounding, process termination, relaunch, and timed-match recovery on Android.

Timed turns are checkpointed approximately once per second and restored paused. Unexpected termination can recover time since the last completed checkpoint, including any storage delay. Local storage errors are reported and saved data is discarded only with confirmation.

## 6. Game feel, onboarding, and accessibility

**Depends on:** The core flows from phases 3-5.

**Outcome:** First-time players understand the game, and groups enjoy playing it repeatedly.

- [ ] Add a concise tutorial covering selection, sorting, scoring, rebounds, and passing the phone.
- [ ] Show a clear answer reveal at the appropriate point without exposing unsolved answers during rebounds.
- [ ] Improve feedback for selections, correct positions, round transitions, and the final winner or tie.
- [ ] Add restrained animation, optional sound, and optional haptics consistent with the visual identity.
- [ ] Check touch targets, text scaling, contrast, screen-reader labels, reduced-motion behavior, and light and dark themes.
- [ ] Test long team names, long answers, small screens, and common Android navigation gestures.

## 7. Playtest and release

**Depends on:** Phases 1-6 reaching a stable, playable state.

**Outcome:** A tested release candidate and the materials needed to publish it.

- [ ] Test complete matches on physical Android devices, including offline play, interruptions, timers, and rematches.
- [ ] Run a closed playtest; collect feedback on rules, question quality, match length, usability, and replayability.
- [ ] Fix release-blocking crashes, game-state errors, accessibility issues, and unclear interactions; repeat testing.
- [ ] Prepare an app icon, screenshots, store description, support contact, and privacy information appropriate to the final app.
- [ ] Review current Google Play requirements for testing, target SDK, data safety, content rating, signing, and publishing.
- [ ] Produce and verify a signed Play Store build; keep signing credentials secure.
- [ ] Publish only after the release candidate passes the agreed checks.

## Later, if playtesting supports it

- [ ] Match history and local statistics.
- [ ] More categories and themed question packs.
- [ ] Additional game modes or configurable rules.
- [ ] Localization.
- [ ] Evaluate online multiplayer, accounts, or monetization separately; none are required for the initial release.
