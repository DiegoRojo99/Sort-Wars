# Match rules

This document defines the rules for configurable matches. Players can choose these settings before starting. See the [initial roadmap](roadmaps/Initial.md).

## Match creation

- Two teams choose non-empty names of up to 20 characters.
- Choose **2, 4, 6, 8, 10, or 12 rounds**. The default is six. An even number gives each team the same number of starting turns.
- Choose an untimed match or a time limit of **30, 60, or 90 seconds per team turn**. The default is untimed.
- Questions are drawn randomly from a mixed question bank, with no question repeated within a match. When the previous match's questions are available, prefer other questions and reuse only as many as necessary.
- Only round counts for which enough eligible questions are available can be started. The app must explain unavailable choices rather than silently changing the settings or repeating questions.
- Team names, round count, time limit, and selected questions remain fixed after the match starts. App preferences such as sound are separate from match rules.
- From the results screen, play again starts a new match with the same teams and settings. The previous match's questions are avoided where enough alternatives exist.
- Returning home or reopening the app offers the saved in-progress match. Starting another match requires confirmation and discards the saved match.

## Turns and scoring

- A round consists of one question with six answers and at most three turns.
- Team A starts the first round, Team B starts the second, and the starting team alternates for the rest of the match. The turn sequences are A-B-A, B-A-B, and so on.
- A team selects answers into open positions and may reorder or remove its selections before submitting.
- Each newly correct position earns one point. Correct positions remain visible and locked for subsequent turns and cannot score again.
- On a rebound, the next team selects the remaining answers into the open positions. Every rebound is a new turn.
- A round ends as soon as all six positions have been found, or after the third turn, whichever happens first. The next round still starts with the team assigned by its round number.
- After the final round, the team with the higher score wins. Equal scores are a tie.
- Between turns, show which team is next. If the team changes, players pass the phone; otherwise the same team keeps it. The next turn begins when the team is ready.

## Timed turns

- A timed turn gets the full configured limit, including each rebound. The clock starts when the answer board is presented, not during the handoff or results screens.
- Players can manually pause and resume. Backgrounding the app or leaving the match screen pauses the clock; returning requires the players to resume explicitly.
- Running timed turns are checkpointed approximately once per second and saved as paused. After an unexpected termination, restoration uses the latest completed checkpoint; up to roughly one second of active time, plus any storage delay, may be recovered.
- When a turn is paused or restored, the remaining time and current selections must be preserved. Time spent paused or backgrounded does not count against the turn.
- When time expires, the turn ends automatically. Score the answers already placed in their current positions; empty positions score nothing and are not randomly filled. Previously locked positions remain locked and do not score again.
- After an incomplete timed turn, any newly correct positions lock normally and the next team can rebound if the round is not complete.
- A submission and a timeout cannot both score or advance the same turn. Once either is accepted, further actions for that turn have no effect.

## Acceptance cases

These are intended behaviors for implementation and testing, not claims about the current app.

1. **Equal starts:** In a six-round match, A starts rounds 1, 3, and 5; B starts rounds 2, 4, and 6. The same balance holds for each supported round count.
2. **Early finish:** If B finds the last position on turn two of round 1, round 2 still starts with B. The handoff screen says to keep the phone.
3. **Partial timeout:** With a 30-second limit, A has placed two answers when time expires. Only newly correct placed answers score; empty positions do not. B receives a fresh 30 seconds for the rebound.
4. **Locked positions:** If a rebound includes two previously locked positions and one newly correct position, the active team earns one point, not three.
5. **Pause and resume:** A team pauses with 12 seconds left, backgrounds the app, and returns later. The turn remains paused with 12 seconds left until resumed.
6. **Single outcome:** A submission and timeout arriving together result in one accepted turn and one score update, never two.
7. **Question availability:** If only six eligible questions exist, a 12-round match cannot start; the app explains why and lets players choose an available count.
8. **Match end:** After the configured final round, no further turn or handoff is shown; the final result displays the winner or a tie.
