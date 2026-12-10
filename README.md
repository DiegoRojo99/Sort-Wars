# 🧠 Sort Wars

**Sort Wars** is a fast-paced, team-based trivia-inspired game built with **React Native**.  
Two teams compete over **2 to 12 rounds**, sorting six answers per round and earning points for **new correct positions**.

---

## 🎮 Gameplay

- Choose 2, 4, 6, 8, 10, or 12 rounds and an untimed, 30-, 60-, or 90-second limit per turn. The default is six rounds, untimed.
- Each match draws different questions from the mixed bank. Each round has one question and up to three turns. Starting teams alternate:
  **A → B → A**, **B → A → B**, repeated for the selected number of rounds.
- Between turns, the next team is shown before play resumes. Pass the phone when the team changes, then continue when ready.
- Select answers in order to fill the open positions. You can remove a selection or use the arrows to reorder selected answers before submitting.
- Each newly correct position earns one point. Correct answers stay visible and locked in place for the next team's rebound.
- On a rebound, select the remaining answers again; the arrows swap selected answers across locked positions. The round ends when all six positions are found or after the third turn.
- The team with the highest score after the final round wins; equal scores are a tie.
- Timed turns pause when the app is backgrounded or the players return home. Resume explicitly to continue; on timeout, only placed answers are scored.
- In-progress matches are saved locally and can be resumed or discarded from home after reopening the app.
- Choose system, light, or dark appearance in Settings; the choice is saved on the device.
- Play again from the results to keep the same teams and settings with fresh questions where possible.

---

## ✨ Features

- 🔢 Sort six answers per question  
- 🔁 Configurable rounds with alternating starting teams and rebounds
- 🧮 Points only for newly correct guesses  
- 👥 Two-team gameplay  
- ⚡ Smooth transitions and animations  
- 📱 Built using **React Native (Expo)** + **TypeScript**

---

## 🧱 Tech Stack

- **React Native** (Expo)
- **TypeScript**
- **React Navigation** for game flow
- **Context API** for game state

---

## 📁 Project Structure

```
/src
  /components     # Reusable UI components
    - AnswerCard.tsx
    - SortBoard.tsx
    - TeamScore.tsx
    - RoundSummary.tsx
  /screens        # Main app screens
    - HomeScreen.tsx
    - GameSetupScreen.tsx
    - GameScreen.tsx
    - ResultsScreen.tsx
  /context        # State management
    - GameContext.tsx
  /utils          # Helper functions and data
    - scoring.ts
    - questions.ts
  /types          # TypeScript type definitions
    - game.ts
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (^22.13.0, ^24.3.0, ^26.0.0, or >=27.0.0)
- npm or yarn
- Expo Go for SDK 58, if running on a physical device

### Installation

1. Clone the repository:
```bash
git clone https://github.com/DiegoRojo99/Sort-Wars.git
cd Sort-Wars
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on your device:
   - Scan the QR code with the Expo Go app (iOS/Android)
   - Or press `w` to run in web browser
   - Or press `a` for Android emulator
   - Or press `i` for iOS simulator

Run the gameplay-rule tests with `npm test`.
See [question bank guidance](docs/Questions.md) for question sources, review, and selection.

Matches and appearance are stored locally, without an account. Timed turns are checkpointed while running and saved paused; after an unexpected termination, the latest completed checkpoint is restored, so up to roughly one second of active time (plus any storage delay) can be recovered. An unreadable or unsupported save is not silently discarded: retry or explicitly discard it. If storage fails, the app reports the error and lets you retry.

---

## 🎯 How to Play

1. **Setup**: Enter team names and choose the number of rounds and time limit.
2. **Each round**: Select six answers in order, then adjust their order if needed.
3. **Rebounds**: The other team selects the unsolved answers for the open positions; if needed, the starting team gets a final turn.
4. **Scoring**: Earn one point for each newly correct position.
5. **Next round**: When all positions are found or three turns have been played, the other team starts the next question.
6. **Winner**: After the selected number of rounds, the team with the highest score wins; equal scores are a tie.

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
