# Question bank

The bank in `src/utils/questions.ts` supplies randomly selected questions for each match.

## Writing and reviewing

1. Write an original, unambiguous sorting question with exactly six distinct answers and one correct order. Do not include the answer in the displayed text.
2. Verify each answer and its position against reliable sources. Prefer primary sources, specify the scope and date for changing facts, and avoid ties or disputed orderings.
3. Give the question a stable, unique ID, a category, a difficulty, source URLs, and the date it was last reviewed. Use `reviewAfter` for facts requiring periodic checking; use `null` for stable facts.
4. Add answers in correct order. Give each answer a stable, unique ID within the question and a position from zero to five.
5. Run `npm test`. Review questions whose `reviewAfter` date has passed before a release; update or remove questions whose answers are no longer reliable.

Difficulty is an editorial estimate, not a gameplay filter. Sources and review dates are for maintaining the bank, not clues shown to players.

## Selection policy

Select without replacement within a match. When the preceding match's question IDs are available, prefer questions not used in that match and reuse only as many as needed. Randomize both selection and final order. If the bank cannot satisfy the requested count, report the error rather than repeating a question or silently reducing the count.

Previous-match IDs are kept in memory while the app is running. Keeping them across app restarts is part of future persistence work.
