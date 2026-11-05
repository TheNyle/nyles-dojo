# Refactoring Legacy Code

Unit tests aren't just useful for shiny new greenfield projects. They can also be an incredibly useful tool for helping to document and understand legacy code.

### Characterisation tests

The tests you'll write in step 1 have a name: **characterisation tests** (Michael Feathers, *Working Effectively with Legacy Code*). Unlike the tests you've written so far, they don't describe what the code *should* do. They pin down what it *actually does*, bugs included, so you can change its structure with confidence that you haven't changed its behaviour.

The technique is simple:

1. Call the code with some input
2. Assert something you know is wrong (`expect(result.t).toBe(-1)`)
3. Read the failure message to find out what it really returned
4. Put the real value into the assertion

You're using the test runner as a probe. When the real value surprises you, you've either misunderstood the code or found a bug; a comment in the test name marks which, and you come back to it in step 3.

At scale this becomes **approval testing** (also called golden-master testing): capture the output for a large set of inputs into a file, and fail if any output changes. Worth knowing about for when the legacy code is 5,000 lines rather than 100.

### Strong-Style Pairing

For this kata, switch from ping-pong to **strong-style pairing**:

> "For an idea to go from your head into the computer, it must go through someone else's hands."

* The **navigator** has the idea and says what to do, at the level of intent ("extract that discount block into a function called `applyBulkDiscount`"), not keystrokes.
* The **driver** types only what they're told. If they disagree or don't understand, they say so and the pair talks it through, but the driver doesn't go off and do their own thing.
* Swap roles every 10–15 minutes, or whenever the tests go green after a refactoring step.

Strong-style fits legacy refactoring well. Understanding this code takes concentration; the navigator can hold the model of what the code does and where the pair is heading, while the driver's hands are busy with the rename-run-tests loop. It's also a good way to transfer refactoring instincts from a more experienced engineer to a less experienced one: put the less experienced engineer on the keyboard.

It's harder than ping-pong. The navigator has to put ideas into words rather than just typing them, and the driver has to trust the process. Expect it to feel slow for the first twenty minutes.

## Kata

**Focus:** Characterisation tests, refactoring, injecting time & strong-style pairing

**Task:**

You have joined a new company, `Nyle's Discount Dojo Supplies`. You are on the Order Processing team, and you have been tasked with making some improvements to the `OrderProcessor` class.

On opening the [file](./legacy.ts), you see that this was clearly written by a lunatic, but it's currently processing a million orders per day so it must work.

1. The first thing you need to do is understand __how__ this thing works. Instead of diving into the code and trying to decipher the inner-workings, you should spend some time wrapping the code in as many unit tests as you can think of.

    The more edge-cases you can capture with unit tests, the better you will understand the current functionality. These tests will also act as a safety net when you come to make changes to the code.

    Be descriptive in the naming of your unit tests. There are a number of facets to this piece of software, so you'll thank yourself later when it comes to refactoring.

    To get you started, your Product manager gives you the following overview of what the `OrderProcessor` does:

    > The Order Processor takes a list of items (each with a `product_name`, `price`, and `qty`) and optionally a `DiscountCode` and a `MemberTier`. It calculates the total basket value (price × quantity for each item), applies a bulk discount for items with 3 or more quantity (one unit free), applies any discount codes to the subtotal, then applies member savings based on tier. It returns the final total, the number of distinct items, and any member savings applied.
    >
    > Discount codes don't apply to baskets under £20. Member savings are: Silver gets £5 off orders over £50 (after discount), Gold gets £10 off orders over £50 or £5 off everything else. Bronze gets nothing.
    >
    > The processor also keeps a running history of orders so we can pull a summary of total revenue, order count, and items sold.

    🐞 Keep an eye out for pesky bugs. When you identify a bug with a unit test, mark it in the test description and come back to it later.

2. It's now time to refactor. The code is impossible to read and isn't the most efficient. Make the code more readable and use your unit tests as a safety net. Feel free to update the language of your unit tests as things become clearer.

    Refactoring has a vocabulary (Martin Fowler, *Refactoring*). The moves you'll most likely need here, roughly in the order you'll want them:

    * **Rename** — `b` → `subtotal`, `m` → `discountAmount`, `h` → `orderHistory`. Do these first; everything else gets easier once you can read the code.
    * **Replace nested conditional with guard clauses** — `if (j) { if (this.c.size > 0) { if (this.c.has(j)) { ... }}}` is three levels of nesting that can be one early return.
    * **Extract function** — the basket-total loop, the discount-code block and the member-savings block are three separate concerns living in one method.
    * **Replace loop with pipeline** — the `while (i < a.length)` loops are `reduce`s wearing a disguise.
    * **Replace magic number with named constant** — what are `20` and `50`?
    * **Separate query from modifier** — `process` both *calculates* a total and *records* it in history. That's two jobs. Aim for a pure `calculate(items, code, tier)` that returns the breakdown and touches nothing, a `record(...)` that appends to history, and a thin `process` that calls one then the other. See [Command-Query Separation](../../docs/TDD.md#command-query-separation).

    One refactor at a time. Run the tests after each. If they go red, undo.

    🕰️ **A note on `new Date()`.** `process` stamps each history entry with today's date. How would you write a test asserting the date is correct? You can't, reliably: the test's answer changes at midnight. The clock is a hidden dependency. Inject it (a `now: () => Date` constructor argument with a default of `() => new Date()` is enough) so your tests can fix the date. This is the same move as Kata 4's logger, applied to time.

    Notice how the query/modifier split above shrinks this problem. Once `calculate` is pure, all the pricing tests need no clock at all. Only `record` touches time, and it's a few lines.

3. Once you've performed the refactor and all of your tests are passing, go back through the code and fix any bugs that you identified in the first step.

    One judgement call to make with your pair: the PM says the processor returns "the number of distinct items", and the code returns the length of the input array. If a basket contains the same `product_name` twice as separate lines, is that one distinct item or two? The PM's wording suggests one. Decide, document the decision in a test name, and implement it.

## Hints

<details>
<summary>How do I test code I don't understand?</summary>

Start with what you *do* know from the PM's description. Write tests for the obvious happy path first, then explore edge cases by experimenting with different inputs. When you genuinely don't know what a call returns, assert something absurd, read the failure, and paste the real value in. That's a characterisation test; it's supposed to feel backwards.
</details>

<details>
<summary>How do I know if something is a bug?</summary>

If the code's behaviour contradicts the PM's description, that's a bug. Write a test that documents the *expected* behaviour — it should fail against the current code.
</details>

<details>
<summary>How should I refactor?</summary>

Rename one variable at a time. Run your tests after each rename to make sure nothing breaks. Once naming is clear, look for structural improvements like simplifying nested conditionals. Your editor's rename-symbol (F2 in VS Code) is safer than find-and-replace: `b` appears inside other identifiers.
</details>
