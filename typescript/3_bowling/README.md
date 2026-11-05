# Bowling

Using all of the practices learned in the String Calculator kata, apply them to a more complex problem space, a game of Bowling.

### Before you start: sketch the design

Spend five minutes with your pair, **before writing any code**, sketching the classes and methods you think you'll need. Most people arrive at something like `Game`, `Frame`, `Roll`, maybe `Bonus`. Write it down and put it to one side.

Then do the kata strictly test-first, and resist adding anything the tests don't force out of you.

At the end, compare what you built with the sketch. This kata is famous because the design TDD leads you to is almost always smaller than the one you drew up front, and `Frame` usually never appears at all. That's the lesson: upfront design guesses at structure the problem doesn't need, and TDD lets the structure that *is* needed emerge from the tests. It doesn't mean never think ahead; it means hold your design loosely and let the tests veto it.

Discuss afterwards: what did you sketch that you didn't need? Did anything turn up that you didn't predict?

### Refactoring in this kata

Bowling gives you plenty of chances to practise the refactor step. Spare and strike logic will start out as separate conditionals; when you notice they share shape, that's the moment to extract. See [When to refactor](../../docs/TDD.md#when-to-refactor). The sample games below are a good candidate for `test.each` once you have a few passing.

## Kata

**Focus:** TDD, emergent design, Red-Green-Refactor & ping-pong pairing

**Task:**

Create a piece of software that tracks the score of a game of 10-pin bowling. The rules of bowling are as follows:

* The game consists of 10 frames.
    * In each frame the player has two rolls to knock down 10 pins.
    * The score for the frame is the total number of pins knocked down, plus bonuses for strikes and spares.
* A spare is when the player knocks down all 10 pins in two rolls.
    * The bonus for that frame is the number of pins knocked down by the next roll.
* A strike is when the player knocks down all 10 pins on their first roll.
    * The frame is then completed with a single roll.
    * The bonus for that frame is the value of the next two rolls.
* In the tenth frame a player who rolls a spare or strike is allowed to roll the extra balls to complete the frame.
    * However no more than three balls can be rolled in tenth frame.

Some example scores are:

```text
X X X X X X X X X X X X          12 rolls: 12 strikes                       10 frames × 30 = 300
9- 9- 9- 9- 9- 9- 9- 9- 9- 9-    20 rolls: 10 pairs of 9 and a miss         10 frames × 9  = 90
5/ 5/ 5/ 5/ 5/ 5/ 5/ 5/ 5/ 5/5   21 rolls: 10 spares, with a final 5        10 frames × 15 = 150
```

Notation: `X` = strike, `/` = spare, `-` = miss (0 pins), and a digit = that many pins.

A function that takes the whole game and returns the score is a perfectly good solution. Like Mars Rover, the problem as stated is a pure function.

### Stretch: make it live

If you finish with time to spare, change the problem. A real scoreboard doesn't get the whole game up front; rolls arrive one at a time and the score is read whenever someone asks.

```typescript
const game = new Game();
game.roll(10);
game.roll(3);
game.roll(6);
game.score(); // 28
```

Refactor your solution into this shape. Your existing tests should barely change: feed each sample game in roll by roll, then assert on `score()`.

This is the first point in the course where state has to survive between calls, and that's exactly what a class is for: some state, the operations allowed on it, and nothing else able to touch it. Notice what the object now has to know that the function didn't (which frame are we in? is the game over?), and notice that the rolls array should be **private**: nothing outside `Game` has any business editing it.

While you're there, keep `roll` and `score` separate. `roll` changes the game and returns nothing (a command); `score` answers a question and changes nothing (a query). It's tempting to have `roll` return the running score so you can assert on it immediately. Resist: every test of rolling then becomes a test of scoring too, and the bonus rules make that painful fast. See [Command-Query Separation](../../docs/TDD.md#command-query-separation).

Then add one rule the function never needed: `roll` after the game is over should throw. That's an **invariant**, a rule the object enforces so it can never be in a bad state. Kata 6 is built on these.

## Hints

<details>
<summary>Where do I start?</summary>

Start with the simplest possible game: all gutter balls (every roll is 0). What should the total score be?
</details>

<details>
<summary>How do I handle spares and strikes?</summary>

Don't try to handle them from the start. Get a basic game working first (no bonuses), then add spare logic, then strike logic — one test at a time.
</details>

<details>
<summary>Stretch: how do I know when the game is over?</summary>

You need to know how many rolls the 10th frame is allowed, which depends on whether it was a strike, a spare, or neither. Work out the index of the first roll of frame 10 (walk frames 1–9, stepping one roll for a strike and two otherwise), then count what's been rolled since. Write the "throws after game over" test first and let it drive this out.
</details>

<details>
<summary>The 10th frame is confusing</summary>

Handle it last. Get frames 1–9 working correctly first. The 10th frame is just a special case of allowing extra rolls when the player earns bonus balls.
</details>
