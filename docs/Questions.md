# Question bank

The bank in `src/utils/questions.ts` is prepared for configurable matches. The existing game still uses its first six questions in a fixed order; match selection will be connected in roadmap phase 3.

## Writing and reviewing

1. Write an original, unambiguous sorting question with exactly six distinct answers and one correct order. Do not include the answer in the displayed text.
2. Verify each answer and its position against reliable sources. Prefer primary sources, specify the scope and date for changing facts, and avoid ties or disputed orderings.
3. Give the question a stable, unique ID, a category, a difficulty, source URLs, and the date it was last reviewed. Use `reviewAfter` for facts requiring periodic checking; use `null` for stable facts.
4. Add answers in correct order. Give each answer a stable, unique ID within the question and a position from zero to five.
5. Run `npm test`. Review questions whose `reviewAfter` date has passed before a release; update or remove questions whose answers are no longer reliable.

Difficulty is an editorial estimate, not a gameplay filter. Sources and review dates are for maintaining the bank, not clues shown to players.

## Selection policy

Select without replacement within a match. When the preceding match's question IDs are available, prefer questions not used in that match and reuse only as many as needed. Randomize both selection and final order. If the bank cannot satisfy the requested count, report the error rather than repeating a question or silently reducing the count.

Keeping previous-match IDs across app restarts is part of future persistence work. Until the configurable engine and persistence are connected, the selection helper is not used by the current game.
