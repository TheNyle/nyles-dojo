# Notification Service

In Kata 4 you tested a side effect by injecting one dependency and asserting on it. This kata scales that up: a service with **four** collaborators, one of them asynchronous, where the thing you care about is a message being sent, not a value being returned. It also introduces **Outside-in TDD** as a way of working.

### What is Outside-in TDD?

In Inside-out TDD (Katas 1–3), you build small pieces first and compose them later. In Outside-in TDD, you start at the system's edge by describing the behaviour you want, with every collaborator replaced by a test double, and work inwards.

The flow for this kata is:

1. Write a test describing one complete behaviour from the outside ("a customer who prefers email gets an email")
2. Run it — see it fail
3. Write just enough production code to make it pass, using the injected collaborators
4. Refactor
5. Pick the next behaviour and repeat

The collaborators here are external systems you don't own, so you never build real versions of them. In real outside-in work you'd also be *designing* those collaborators as you discover you need them. Here they're given, so you can concentrate on the testing rhythm.

### Stub queries, mock commands

With four collaborators it's tempting to assert that every one of them was called. Don't. A test that checks every call is a mirror of the implementation and breaks every time you refactor.

Instead, classify each collaborator:

* **Queries** return data your service needs. **Stub** them: give them canned return values and never assert on them. `OrderRepository`, `CustomerPreferences` and `TemplateEngine` are queries.
* **Commands** cause something to happen in the outside world. **Mock** them: assert they were called with the right arguments. `NotificationSender` is the only command.

So every test in this kata has the same shape: arrange the stubs, call the service, assert on the sender. See [Test Doubles](../../docs/TDD.md#test-doubles).

The reason the four collaborators sort so cleanly is that each one is *either* a command *or* a query, never both. That's [Command-Query Separation](../../docs/TDD.md#command-query-separation), and it's worth applying to your own service too: `sendOrderConfirmation` should return nothing. Its job is the effect.

## Kata

**Focus:** Outside-in TDD, test doubles, async & ping-pong pairing

**Task:**

You are building the notification service for an e-commerce platform. When a customer places an order, the service sends them a confirmation via their preferred channel (email or SMS).

### Collaborators

Your service depends on four external systems. Their interfaces are in [`task.ts`](./task.ts) and you **cannot** modify them. Your service receives them as injected dependencies.

One of them, `OrderRepository`, is **asynchronous**: it returns a `Promise`, as any real database or HTTP client would. That makes your service async too. The other three are synchronous so you can see the two styles side by side.

```typescript
interface OrderRepository {
  findById(orderId: string): Promise<Order | null>;
}

interface CustomerPreferences {
  getPreferences(customerId: string): Preferences | null;
}

interface TemplateEngine {
  render(templateName: string, data: Record<string, string>): string;
}

interface NotificationSender {
  sendEmail(to: string, subject: string, body: string): void;
  sendSms(to: string, body: string): void;
}
```

Where:

```typescript
interface Order {
  id: string;
  customerId: string;
  customerName: string;
  total: number;
}

interface Preferences {
  channel: "email" | "sms";
  email: string;
  phone?: string;
}
```

### Requirements

Given an order ID, the service should:

1. Look up the order
2. Look up the customer's preferences and contact details
3. Render the `"order-confirmation"` template with `{ customerName, orderTotal }`, where `orderTotal` is formatted as pounds with two decimal places (`49.99` → `"£49.99"`, `120` → `"£120.00"`)
4. Send the rendered body through the right channel

### Business Rules

1. **Preferred channel.** Email goes to `preferences.email` with the subject `"Order Confirmation — #[orderId]"`. SMS goes to `preferences.phone` with no subject.
2. **No phone, no SMS.** If the customer prefers SMS but has no phone number, send an email instead.
3. **High-value orders go by email.** Orders with a total **over £500** are always sent by email, regardless of preference, so there's an audit trail.
4. **Missing preferences.** If the customer has no preferences on record, reject with `"No contact details for customer: [customerId]"`. We can't send anything without an address.
5. **Missing order.** If the order doesn't exist, reject with `"Order not found: [orderId]"` and send nothing.

### Example

Alice (`CUST-1`) places order `ORD-123` for `49.99`. Her preferences are `{ channel: "email", email: "alice@example.com" }`.

* `orderRepo.findById("ORD-123")` is stubbed to resolve to `{ id: "ORD-123", customerId: "CUST-1", customerName: "Alice", total: 49.99 }`
* `customerPrefs.getPreferences("CUST-1")` is stubbed to return her preferences
* `templateEngine.render(...)` is stubbed to return `"Hi Alice, your order for £49.99 has been confirmed!"`

The test awaits the service, then asserts **one thing**:

```typescript
await service.sendOrderConfirmation("ORD-123");

expect(sender.sendEmail).toHaveBeenCalledWith(
  "alice@example.com",
  "Order Confirmation — #ORD-123",
  "Hi Alice, your order for £49.99 has been confirmed!"
);
```

To test the formatting rule, let the template engine stub capture its arguments and assert it received `orderTotal: "£49.99"`. That's the one place asserting on a query is justified, because the formatting *is* the behaviour under test. Alternatively, write a tiny `formatMoney` function and test it directly.

### Suggested test order

Each line is one Red-Green-Refactor cycle. Swap driver and navigator on each.

1. Email preferred → `sendEmail` called with address, subject and body
2. SMS preferred → `sendSms` called with phone and body
3. SMS preferred, no phone → falls back to `sendEmail`
4. Total over £500, SMS preferred → `sendEmail`
5. Total formatted as `£` with two decimals
6. No preferences → throws, nothing sent
7. Order not found → throws, nothing sent

## Hints

<details>
<summary>How do I inject four dependencies?</summary>

Two common shapes. Both are dependency injection; pick whichever reads better to your pair.

A class with a constructor:

```typescript
class NotificationService {
  constructor(
    private orders: OrderRepository,
    private prefs: CustomerPreferences,
    private templates: TemplateEngine,
    private sender: NotificationSender,
  ) {}

  async sendOrderConfirmation(orderId: string): Promise<void> { /* ... */ }
}
```

A factory that returns a function:

```typescript
function createNotificationService(deps: {
  orders: OrderRepository;
  prefs: CustomerPreferences;
  templates: TemplateEngine;
  sender: NotificationSender;
}) {
  return async function sendOrderConfirmation(orderId: string): Promise<void> { /* ... */ };
}
```
</details>

<details>
<summary>Setting up the stubs is repetitive</summary>

Good — that's a smell worth refactoring. Write a small helper in your test file that builds the four doubles with sensible defaults and lets each test override what it cares about:

```typescript
function setup(overrides: { order?: Order | null; prefs?: Preferences | null } = {}) { /* ... */ }
```

Keep the test body down to the one or two lines that make this test different from the others.
</details>

<details>
<summary>How do I assert that nothing was sent?</summary>

```typescript
expect(sender.sendEmail).not.toHaveBeenCalled();
expect(sender.sendSms).not.toHaveBeenCalled();
```

For the error cases, the service is async so the error arrives as a rejected promise:

```typescript
await expect(service.sendOrderConfirmation("ORD-404")).rejects.toThrow("Order not found: ORD-404");
```

Note the `await` in front of `expect`. Without it the test finishes before the promise settles and passes regardless.
</details>

<details>
<summary>How do I stub and test something async?</summary>

Stub with `mockResolvedValue` instead of `mockReturnValue`:

```typescript
const orders: OrderRepository = {
  findById: jest.fn().mockResolvedValue({ id: "ORD-123", customerId: "CUST-1", customerName: "Alice", total: 49.99 }),
};
```

Make the test function `async` and `await` the call to your service before asserting:

```typescript
test("emails the customer when they prefer email", async () => {
  // arrange stubs...
  await service.sendOrderConfirmation("ORD-123");
  expect(sender.sendEmail).toHaveBeenCalledWith(/* ... */);
});
```

If you forget the `await`, the assertion runs before the email has been "sent" and the test fails with a confusing "called 0 times". If a test passes when you expected it to fail, check for a missing `await` first.
</details>

<details>
<summary>Should I check the order repository was called with the right ID?</summary>

Usually not. If the service looked up the wrong order, the sender assertion would already fail (wrong name in the body, wrong ID in the subject). Asserting on the query as well adds nothing except a second thing to break when you refactor.
</details>
