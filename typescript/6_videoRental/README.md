# Video Rental

This kata focuses on **Domain-Driven Design (DDD)**. You'll model a rich business domain — pricing rules, inventory management, and transactions — using the language of the business.

### What is DDD?

Domain-Driven Design is an approach where the structure of your code mirrors the language and concepts of the business domain. Instead of thinking in terms of technical layers (controllers, services, repositories), you think in terms of **domain objects** that represent real concepts.

Key principles:

* **Ubiquitous language:** Use the same terms in your code as the business uses. If the business says "rental," your code has a `Rental` — not a `Transaction` or `Record`.
* **Rich domain models:** Business logic lives inside domain objects, not in a separate "service" layer. A `Movie` knows its pricing rules. A `Rental` knows whether it's overdue.
* **Encapsulation:** Domain objects protect their own invariants. You can't create an invalid rental or a negative price.
* **Value objects:** Small, immutable concepts like `Money`, `DateRange`, or `MovieType` that carry meaning beyond raw primitives.

### If you've mostly written functions so far

That was the right call: Katas 1, 2, 4 and 5 are all problems shaped like a function. This kata isn't. A rental store has state that lives across many calls (what's in stock, who has what, when it's due) and rules that must hold no matter which order things happen in. That's the situation classes exist for, and DDD as taught here is object-oriented. Kata 7 hands you a class; Kata 8 asks for a rich domain model. This is the kata where you switch.

The translation is mechanical once you see it:

| You've been writing | Write instead |
|---|---|
| A validation function called before using some data | A constructor that refuses to build an invalid object (`new Money(-5)` throws) |
| Plain data plus helper functions that take it as the first argument | A class whose methods are those helpers (`rental.isOverdue(today)` rather than `isOverdue(rental, today)`) |
| A module with an array nobody is supposed to touch | A class with a `private` field and methods that are the only way to change it |
| A type alias for a shape | A value object: immutable, compared by value, with behaviour (`price.times(3)`, `dateRange.contains(day)`) |

The point isn't syntax. It's that the object becomes responsible for its own correctness, so the rest of the code can assume every `Rental` it meets is a valid one. See [Encapsulation and invariants](../../docs/TDD.md#encapsulation-and-invariants).

If you did the Bowling stretch, you've already done this once.

### Approach

Use whichever TDD style you're comfortable with (inside-out or outside-in — you've practiced both now). The focus here is on **modelling the domain well**, not on a specific testing technique.

Ask yourself:
- What are the key nouns in this domain? (These become your classes/types)
- What are the business rules? (These become methods on your domain objects)
- What language does the business use? (This becomes your naming)

## Kata

**Focus:** Domain-Driven Design & TDD

**Task:**

You are building a system for a video rental store. Customers can rent movies, return them, and receive receipts. The system needs to track inventory, calculate pricing, and handle late fees.

### User Stories

#### KATA-001 — Customer rents a single movie

As a store clerk
I want to process a movie rental for a customer
So that they receive a receipt and the inventory is updated

**Acceptance Criteria:**
* Customer provides their ID and movie title
* System checks if movie is available
* System calculates rental price based on movie type
* System generates a receipt with customer name, movie title, rental date, due date, and price
* System updates inventory (removes movie from available stock)

#### KATA-002 — Customer rents multiple movies

As a store clerk
I want to process multiple movie rentals in one transaction
So that customers can rent several movies at once

**Acceptance Criteria:**
* Customer can rent multiple movies in a single transaction
* Receipt shows all movies with individual prices and total
* All movies are removed from available inventory
* If any movie is unavailable, the entire transaction fails (no partial rentals)

#### KATA-003 — Customer returns movies

As a store clerk
I want to process movie returns
So that inventory is updated and late fees are calculated

**Acceptance Criteria:**
* Customer provides their ID and returned movies
* System calculates late fees for overdue movies
* System adds movies back to available inventory
* System generates return receipt showing any late fees owed

### Business Rules

**Movie Types and Pricing**

The customer chooses how many days they want the movie for when they rent it. The due date is the rental date plus that many days.

| Type | Daily Rate | Minimum Charge |
|------|-----------|----------------|
| New Release | £3.00/day | 1 day |
| Regular | £2.00/day | 3 days |
| Children's | £1.50/day | 5 days |

Price is `daily rate × days rented`, but never less than the minimum charge for that type. A Regular movie rented for 1 day costs £6.00 (the 3-day minimum); rented for 5 days it costs £10.00. A New Release has no effective minimum.

**Late Fees**

Charged per day from the day after the due date until the movie is returned.

| Type | Late Fee |
|------|----------|
| New Release | £3.00 per day |
| Regular | £1.50 per day |
| Children's | £1.50 per day |

**Invariants:**
* A movie cannot be rented if it's not in stock
* A transaction either fully succeeds or fully fails — no partial rentals
* Late fees are calculated from the day after the due date
* A customer must exist to process a rental
* Dates come from outside the domain. Pass the rental date and return date in; never call `new Date()` inside your domain objects, or your late-fee tests will depend on when you run them.

### Domain Concepts

Consider how you might model these:
* **Movie** — has a title and a type that determines pricing
* **Customer** — has an ID, a name, and rental history
* **Rental** — connects a customer to a movie with dates; knows whether it's overdue
* **Receipt** — a record of a transaction (rental or return)
* **Inventory** — tracks which movies are available

These are suggestions, not prescriptions. Let your tests drive the design.

## Hints

<details>
<summary>Where do I start?</summary>

Start with the simplest user story (KATA-001) and the simplest business rule within it. What's the first test? Perhaps: "renting a New Release for 1 day costs £3.00." Then "renting a Regular movie for 1 day costs £6.00" will force the minimum-charge rule out of you.
</details>

<details>
<summary>How do I handle pricing?</summary>

Pricing depends on movie type. Consider whether the movie itself should know its price, or whether a separate pricing concept handles it. Either can work — let your tests guide you.
</details>

<details>
<summary>When should I refactor toward DDD concepts?</summary>

Don't introduce domain objects before you need them. Write tests, make them pass with simple code, then refactor when you see duplication or unclear naming. The domain model emerges through refactoring, not upfront planning.
</details>
