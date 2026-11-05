# Nyle's Dojo

Welcome to Nyle's Dojo. Take your shoes off.

### What's a Kata?

Kata is a Japanese word meaning "form". It is a pattern of martial arts movements that are designed to be repeated and practiced.

The primary intention of these katas is to practice Test-Driven Development (TDD) and learn new methods of pairing.

### Further Reading

* [Pairing](./docs/PAIRING.md)
* [Test-Driven Development (TDD)](./docs/TDD.md)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- A pair partner (recommended!)

### Setup

```bash
cd typescript
npm install
```

### Running Tests

```bash
npm test           # run all tests once
npm run test:watch # run tests in watch mode (re-runs on file changes)
```

### How to Work Through the Katas

Work through the katas in order — they're designed to build on each other. Each kata has its own `README.md` with detailed instructions. You'll find:

- `task.ts` — where you'll write your implementation. Empty in the early katas; later ones ship interfaces or code you must work with.
- `task.test.ts` — a template test file to get you started

Open the kata's README, read the requirements, then write your first failing test.

### A note on style

You'll notice the katas don't all want the same shape of code, and that's deliberate. String Calculator, Mars Rover, the Logger and the Notification Service are problems shaped like functions: input in, result out, nothing remembered. Write them as functions. Video Rental and the capstone have state that must stay consistent across many calls, and rules that objects have to enforce on themselves. Write those as classes. Bowling sits in between and has an optional stretch that turns one into the other.

The skill the course is after is choosing deliberately. The question each time is: *is there state that has to survive between calls and stay valid?* If not, a class is ceremony. If so, a function with a shared variable is a bug waiting to happen.

## Katas

### 0. Space Flight Booking System

**Focus:** Baseline — no guidance, just build it

**Task:**

Build a booking system for Lunar Lines, the first commercial space tourism company. Handle passenger bookings, pricing, cancellations, and waitlists. You'll revisit this at the end of the course with all the skills you've learned.

### 1. String Calculator

**Focus:** TDD, Red-Green-Refactor & ping-pong pairing

**Task:**

Implement a function that takes a string of comma-separated numbers and returns the sum. An empty string should return `0`.

### 2. Mars Rover

**Focus:** TDD & clean design

**Task:**

Implement the control software for a rover deployed to Mars. The rover receives basic instructions to move (`M`), turn left (`L`) and turn right (`R`) on a grid. Track its position and direction.

### 3. Bowling

**Focus:** TDD, Red-Green-Refactor & ping-pong pairing

**Task:**

Create a piece of software that tracks the score of a game of 10-pin bowling.

### 4. String Calculator — Logger

**Focus:** Dependency injection, test doubles & ping-pong pairing

**Task:**

Extend a finished String Calculator so that it logs every result and raises an alert if logging fails. The implementation is trivial; the lesson is how to test a side effect by injecting a dependency and asserting on a test double.

### 5. Notification Service

**Focus:** Outside-in TDD, test doubles, async & ping-pong pairing

**Task:**

Build a notification service that coordinates four external systems (one of them async) to send order confirmations to customers via their preferred channel. Stub the queries, mock the command, and let the outside-in tests drive the orchestration.

### 6. Video Rental

**Focus:** Domain-Driven Design & TDD

**Task:**

Build a system for a video rental store. Model the domain — movies, customers, rentals, pricing rules, and late fees — using the language of the business.

### 7. Refactoring Legacy Code

**Focus:** Characterisation tests, refactoring, injecting time & strong-style pairing

**Task:**

Wrap the legacy code in characterisation tests until you're confident you understand what it does. Then refactor for readability (including pulling the hidden clock dependency out), and fix any bugs you found along the way.

### 8. Space Flight Booking System (Revisited)

**Focus:** Applying everything — TDD, DDD, mocking, clean design, legacy integration

**Task:**

Return to the Space Booking system from week 0. This time, approach it with all the techniques you've learned. Integrate with the pre-built fare calculator, mock the external services, model the domain properly, and build it test-first.
