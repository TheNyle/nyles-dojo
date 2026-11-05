# String Calculator — Logger

Every kata so far has had the same shape: call a function, check the return value. Real code isn't always that convenient. Often the thing you care about is a *side effect* — a message was logged, an email was sent, a payment was charged — and there's no return value to inspect.

This kata adds one small side effect to code you already know, so you can learn how to test it without anything else getting in the way. It is the stepping stone to the Notification Service kata.

### Dependencies and test doubles

If `add` writes to the console directly, you can't test what it wrote. If instead `add` is *given* something to write to, your test can hand it a stand-in and inspect that afterwards.

That's **dependency injection**: the function receives the things it depends on from outside rather than creating or importing them itself. It doesn't need classes or a framework. Passing a parameter is enough:

```typescript
add("1,2", logger);
```

The stand-in you pass from a test is a **test double**. The two kinds you'll use here:

* A **stub** gives canned answers to the code under test. You configure it; you don't check it afterwards.
* A **mock** records how it was called so your test can assert on it afterwards.

A good rule of thumb: **stub queries, mock commands**. If the dependency *returns* something your code needs, stub it. If your code *tells* the dependency to do something, mock it and assert the call happened.

More in [Test Doubles](../../docs/TDD.md#test-doubles).

## Kata

**Focus:** Dependency injection, test doubles & ping-pong pairing

**Task:**

[`task.ts`](./task.ts) contains a finished `add()` from Kata 1, plus two interfaces you cannot change: `Logger` and `Alerter`. Extend `add()` in two steps. Continue to use ping-pong pairing and Red-Green-Refactor; the implementation is tiny, so put your attention on the shape of the tests.

### Step 1 — Log every result

After calculating the sum, `add` must call `logger.log(...)` with the result as a string.

* `add("1,2", logger)` → returns `3` and calls `logger.log("3")`
* `add("", logger)` → returns `0` and calls `logger.log("0")`

Write the first test with a **hand-written double**: a plain object that implements `Logger` and pushes every message into an array. Assert on the array. Once that's green, write the second test using `jest.fn()` and `toHaveBeenCalledWith` so you can see the two are equivalent.

### Step 2 — Alert if logging fails

Logging is best-effort. If `logger.log` throws, `add` must:

* still return the correct sum
* call `alerter.notify(...)` with the logger's error message

```typescript
add("1,2", logger, alerter)
```

* `logger.log` throws `new Error("disk full")` → `add` returns `3` and calls `alerter.notify("disk full")`
* `logger.log` succeeds → `alerter.notify` is **not** called

Here the logger is a **stub** (you configure it to throw) and the alerter is a **mock** (you assert it was called). Notice you never assert that the logger was called in these tests — that's not what they're about.

### What to assert

| Test | Logger | Alerter |
|------|--------|---------|
| Logs the result | assert `log` called with result | n/a |
| Alerts on log failure | stub to throw | assert `notify` called with error message |
| No alert when log succeeds | stub (does nothing) | assert `notify` **not** called |

## Hints

<details>
<summary>What does a hand-written double look like?</summary>

```typescript
const messages: string[] = [];
const logger: Logger = {
  log: (message) => { messages.push(message); }
};

add("1,2", logger);

expect(messages).toEqual(["3"]);
```

That's all a mock is: something that remembers what it was told. `jest.fn()` is a generic version of this with nicer assertions.
</details>

<details>
<summary>How do I do the same with jest.fn()?</summary>

```typescript
const logger: Logger = { log: jest.fn() };

add("1,2", logger);

expect(logger.log).toHaveBeenCalledWith("3");
```

To make it throw:

```typescript
const logger: Logger = {
  log: jest.fn().mockImplementation(() => { throw new Error("disk full"); })
};
```
</details>

<details>
<summary>Do I have to pass the alerter every time?</summary>

Decide with your pair. Options include an optional third parameter, a single `deps` object, or a factory `createAdd({ logger, alerter })` that returns the `add` function. The Notification Service kata will show the class-based version of the same idea. All of them are dependency injection; the shape is a design choice.
</details>

<details>
<summary>Should I assert the logger was called in the alerter tests?</summary>

No. Each test should assert one behaviour. The alerter tests are about what happens when logging fails; the logging tests already cover that `log` is called. Over-asserting couples tests to implementation detail and makes them break for the wrong reasons.
</details>
