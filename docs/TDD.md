# Test-Driven Development (TDD)

At its core, TDD simply means writing tests before you write software.

### How to use TDD

When faced with a new software requirement, before diving into the implementation, take some time to think about how the problem can be broken down into bite-size requirements which we can write tests for.

Whether you have a clear route in your head, or you only have the first requirement, TDD will work for both approaches.

The process, known as `Red-Green-Refactor` is as follows:

1. Write the simplest test for the simplest requirement you can think of and watch it fail (Red)
2. Write the smallest amount of code to make the test pass (Green). Do **not** optimise too early. Remember YAGNI (You ain't gonna need it)
3. Once all tests are green. Look for optimisations you can make and refactor.
4. Repeat

### Why use TDD?

Writing tests before we write software forces us to think about our code in a particular way. It forces you to think of the problems you need to solve before you think about the solution.

After all, we write software to satisfy a set of requirements, so why not start with the requirements driving the software?

Another great benefit of TDD is that you are forced to write your software in a testable way from the start. Have you ever written an entire feature and then come to write unit tests only to question "How the heck do I test this?".

### Should I always use TDD?

TDD can be used in most scenarios but there is no mandate for where and when you must use it. After some practice, the benefits and the strengths should become clear, and it should be another tool you can choose to use wherever it applies.

### Writing good tests

A test is documentation that happens to be executable. Someone reading only the test names should be able to tell what the code does.

**Name the behaviour, not the method.** A good name states the situation and the expected outcome. A bad name repeats the function signature.

```typescript
// Bad: tells you nothing when it fails
test("add", () => { ... });
test("test 3", () => { ... });

// Good: reads like a specification
test("returns 0 for an empty string", () => { ... });
test("treats newline as a delimiter", () => { ... });
test("sends an email when the customer prefers email", () => { ... });
```

Group related tests with `describe` so the output reads as a tree: `describe("Rover") → describe("turning") → test("turns right from N to E")`.

**Structure every test as Arrange, Act, Assert.** Set up the inputs, do the one thing, check the result. Separate the three with a blank line. If a test has several Acts, it's several tests.

```typescript
// (Bowling, in its "make it live" stretch form)
test("spare scores the next roll as a bonus", () => {
  const game = new Game();                 // Arrange
  game.roll(5); game.roll(5); game.roll(3);

  const score = game.score();              // Act

  expect(score).toBe(16);                  // Assert
});
```

**One behaviour per test.** A test with five assertions on five different things fails for five reasons, and you'll have to read the body to find out which. Multiple assertions about *one* outcome (e.g. `x` and `y` of a position) are fine.

**Use `test.each` for tables of examples.** When the same behaviour is being checked with different inputs, a table is clearer than ten near-identical tests, and each row still gets its own line in the output.

```typescript
test.each([
  ["", 0],
  ["1", 1],
  ["1,2", 3],
  ["1\n2,3", 6],
])("add(%j) returns %i", (input, expected) => {
  expect(add(input)).toBe(expected);
});
```

Mars Rover's examples table and Bowling's sample games are both good candidates. Don't reach for it on the first test, though: write two or three plain tests first, then collapse them into a table in the refactor step once the pattern is obvious.

### The simplest thing, and when to stop doing it

"Write the smallest amount of code to make the test pass" is the step people argue about most. Two failure modes:

* **Too clever too early.** The test says `add("") → 0` and you write a full parser. Now you have untested code and you've skipped the design feedback that the next few tests would have given you. Delete it and return `0`.
* **Too literal for too long.** You've got five tests and the implementation is a five-branch `if` on the exact inputs. You're no longer learning anything about the design; you're just transcribing tests. Time to generalise.

The useful heuristic is **Transformation Priority Premise** (Uncle Bob): prefer the smallest *change in kind*. Roughly, from cheapest to most expensive: return a constant → return a variable → add a conditional → add a loop → introduce a function → introduce a type. Each new test should force you one step down that list at most. If you're adding a loop while the tests only ever have one element, you've jumped ahead. If you've got three near-identical conditionals, you've waited too long.

**Fake it, obvious implementation, triangulation.** Kent Beck's three ways to go green:

1. **Fake it.** Return the constant the test wants. Use this when you don't yet see the general solution.
2. **Obvious implementation.** If the real code is a one-liner you're certain of, just write it. Faking `add("1,2")` with `return 3` teaches you nothing.
3. **Triangulation.** Write a second test with different data so that the fake can't survive, and let the two tests pin down the general rule. Use this when you're unsure what the general rule is.

### When to refactor

The refactor step is where the design happens. Red and Green are about *behaviour*; Refactor is about *structure*. Some rules of thumb:

* **Only on green.** Never refactor and change behaviour in the same step. If a refactor turns a test red, revert and take a smaller step.
* **Refactor when you see duplication, not before.** Two similar lines are fine. Three is a pattern. This is the "rule of three", and it's why Bowling's spare and strike logic should start as separate conditionals and only later become one.
* **Refactor when a name is wrong.** If you've just added a third parameter to `add` and the function no longer only adds, the refactor is a rename.
* **Refactor when the next test is hard to write.** If you can't see how to set up the next scenario without a lot of ceremony, the production code's shape is fighting you. Fix the shape first, then write the test.
* **Refactor the tests too.** Repetitive setup becomes a helper. Three tests with the same assertion and different data become `test.each`. Test code is code.
* **Small steps, run the tests after every one.** Extract one function. Run. Rename one variable. Run. If you've made five changes and the tests are red, you don't know which one broke it.

What a refactor is *not*: adding a feature, fixing a bug, or "while I'm in here" changes. Those get their own red test first.

### Styles of TDD

There are a couple of styles of TDD that take slightly different approaches.

#### Inside-Out

Inside-out is often the default way a lot of engineers approach TDD. You start with a small piece of functionality that is easy to describe and draw-up requirements for. You then work your way out from the most specific part of the system, up to the external-facing interfaces of the system.

The diagram below attempts to illustrate how this might looks for a `Checkout` service. The `Checkout` is used across the codebase as a re-usable domain service, but it may also be made up of other components like a `TaxCalculator` or a `DiscountCalculator`.

![Inside-Out TDD](./images/inside-out.png "Inside-Out TDD")

Using Inside-out, you might pick a specific piece of functionality that you have set requirements for, and work your way up to the more generic interface (right-to-left).

Inside-out focuses on the functionality of each component. This also lends itself to being able to easily build-up integration tests between components.

#### Outside-In

Outside-in takes the reverse approach to writing software. Everything is still TDD, but you start from the perspective of user behavior and business outcomes, rather than specific functionality.

Outside-in uses a lot of the principles of Behaviour-Driven Development (BDD) which focuses on collaboration, clear specifications, and user-centric behavior.

The issue you'll quickly find with Outside-in is that the lower-level functions are not yet defined. You stand them in with test doubles until you get to them.

Outside-in focuses on the collaboration that happens between components.

![Outside-In TDD](./images/outside-in.png "Outside-In TDD")

#### Comparing TDD styles

The primary difference between the two approaches is how you arrive at the more generic interface.

There is no right or wrong approach. In fact, a combination of the 2 can often be useful.

You'll also see the terms **Classicist** (or Detroit/Chicago school) and **Mockist** (London school). These are often used as synonyms for inside-out and outside-in, but they describe a different axis: *how you verify*, not *where you start*. A classicist checks state and prefers real objects or fakes; a mockist checks interactions and prefers mocks. You can work outside-in with fakes (classicist, outside-in) or inside-out with mocks for awkward dependencies (mockist, inside-out). In this course, Kata 5 is outside-in and leans mockist for its one command; Kata 6 is whichever direction you like and classicist, because domain objects are best tested by their state.

| Inside-Out | Outside-In |
| ---------- | ---------- |
| Start with small functions (unit tests) | Start with a public API (behavior-driven) |
| Build larger pieces using tested small units | Write tests for the desired behavior first |
| Integration happens naturally | Fill in the internal logic as needed |

### Encapsulation and invariants

Most of the early katas are functions: input in, answer out, nothing kept. When a problem has state that lives across many calls, you have a choice between a function with a shared variable and an object. The object wins when there are **invariants**: rules about the state that must always hold.

An invariant is a statement that is true before and after every operation. "A game has at most 21 rolls." "A rental's due date is after its rental date." "Stock is never negative." "A booking's passengers all meet the destination's minimum age."

**Encapsulation** is how an object keeps its invariants: the state is private, and the only way to change it is through methods that check the rule first.

```typescript
// No encapsulation: anything can break the rule, so everything must re-check it
type Stock = { count: number };
function remove(stock: Stock) { stock.count--; }   // can go negative

// Encapsulated: the rule is checked once, in the only place it can be broken
class Stock {
  constructor(private count: number) {
    if (count < 0) throw new Error("Stock cannot be negative");
  }
  remove(): void {
    if (this.count === 0) throw new Error("Out of stock");
    this.count--;
  }
  isAvailable(): boolean { return this.count > 0; }
}
```

What this buys you in a TDD course:

* **Invariants are tests.** "Removing from empty stock throws" is a test you write once against `Stock`, and then no other test in the system needs to worry about negative stock.
* **Constructors are validation.** If `new Rental(movie, customer, dates)` refuses bad input, every function that receives a `Rental` can trust it. Compare that with validating a plain object at every call site.
* **The design shows you where the rules live.** Asking "what must always be true about this thing?" is how you decide what's a method and what's a class. That's the DDD question in Kata 6.

What it costs: more ceremony, harder to compose, and a temptation to make everything a class. Resist that. **Value objects** (`Money`, `DateRange`) and **entities** (`Rental`, `Flight`) earn a class because they have invariants. A calculation with no state (`add`, the rover, a fare formula) doesn't, and wrapping it in a class adds nothing.

The test for the decision: *is there state that must survive between calls and stay valid?* If yes, object. If no, function.

### Command-Query Separation

A simple design rule that makes code dramatically easier to test (Bertrand Meyer): **a method should either change something or answer something, never both.**

* A **query** returns a value and has no side effects. Calling it twice gives the same answer and changes nothing. `game.score()`, `stock.isAvailable()`, `calculateTotal(items)`.
* A **command** changes state (or the outside world) and returns nothing. `game.roll(7)`, `stock.remove()`, `sender.sendEmail(...)`.

A pure function is a query by definition. The rule only becomes interesting once something has state, which is why it first comes up in the Bowling stretch and matters most from Kata 6 on.

Why this matters for TDD: the two kinds are tested differently, and each is simple on its own.

| | How you test it | Needs a double? |
|---|---|---|
| Query | Call it, assert on the return value | No |
| Command | Call it, then observe the effect: either through a query on the same object, or through a mock of the collaborator it called | Only if the effect leaves the object |

A method that does both forces both kinds of assertion into one test, and usually hides a second responsibility. `process()` in Kata 7 calculates a total *and* records history with a timestamp; the calculation is a pure query that doesn't need a clock, but because it's welded to the command, the whole thing does. Splitting them makes most of the code trivially testable and confines the clock to one small place.

Some signs you've violated it:

* A method that mutates and returns the new state (`roll(pins): number` returning the running score). Return `void` and add a separate query.
* A getter that lazily initialises, caches, or logs. It's a query with a side effect; callers can't tell it changed anything.
* A method whose test needs both `expect(result)` and `expect(mock).toHaveBeenCalled()`. Ask whether it's two methods.

**Boundaries will break the rule, and that's fine.** Real APIs often return a result from a side effect (`charge()` returning a `transactionId`, `stack.pop()`, `fetch()`). You can't redesign a payment gateway. Keep your *own* code CQS-compliant, and let the adapter that talks to the external system be the one place that handles both.

This is also where the "stub queries, mock commands" rule in the next section comes from. If your code is CQS-compliant, every collaborator is obviously one or the other, and the testing decision makes itself.

### Test Doubles

A **test double** is anything that stands in for a real dependency during a test, the same way a stunt double stands in for an actor. You use one when the real thing is slow (a database), unpredictable (the clock, a network), has side effects you don't want (sending email), or simply doesn't exist yet (Outside-in TDD).

For a double to be usable, the code under test has to *receive* its dependency rather than reaching out and grabbing it. That's **dependency injection**. It doesn't require classes or a framework; passing a parameter counts.

```typescript
// Hard to test: reaches out for its dependency
function add(numbers: string) {
  const result = /* ... */;
  console.log(result);
  return result;
}

// Easy to test: receives its dependency
function add(numbers: string, logger: Logger) {
  const result = /* ... */;
  logger.log(String(result));
  return result;
}
```

#### Kinds of double

The names get used loosely in practice (Jest calls everything a "mock"), but the distinctions are useful when deciding what to assert.

| Kind | What it does | What you check |
|------|--------------|----------------|
| **Stub** | Returns canned answers | Nothing. It exists to feed the code under test. |
| **Mock** | Records how it was called | That it was called (or not) with the right arguments. |
| **Fake** | A working but simplified implementation, e.g. an in-memory repository | The outcome, the same as you would with the real thing. |
| **Spy** | Wraps the real implementation and records calls | Calls, while real behaviour still happens. Rarely needed in katas. |

In Jest, `jest.fn()` can be any of the first two: with `mockReturnValue` it's a stub, with `toHaveBeenCalledWith` it's a mock. A hand-written object that implements the interface works just as well and is often clearer.

#### Stub queries, mock commands

The rule of thumb for which to use:

* A **query** returns data and changes nothing. Stub it. Don't assert it was called; if the code under test had asked the wrong question, the result it produces would already be wrong and your other assertions would catch it.
* A **command** changes something in the outside world and typically returns nothing. Mock it. The call *is* the behaviour you're testing, so asserting on it is the only way to know it happened.

Following this keeps tests tied to **what the code does**, not **how it does it**. A test that asserts every collaborator was called in order is a mirror of the implementation: it passes when the code is right, but it also fails whenever you refactor, which is the opposite of what a test suite is for.

#### Smells

* **Asserting on stubs.** `expect(repo.findById).toHaveBeenCalledWith("ORD-1")` when the result of that lookup is already visible in what got sent. Delete it.
* **Asserting call order between queries.** Nobody outside the function can tell or care.
* **One test, many assertions on many doubles.** Usually means the test is covering several behaviours. Split it.
* **Mocking the thing you're testing.** If you find yourself doubling a value object or a pure function you own, test it directly instead.
