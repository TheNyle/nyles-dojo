/**
 * A finished String Calculator from Kata 1, so every pair starts from the
 * same place. You are free to change this file — that's the point of the kata.
 *
 * Supports: empty string → 0, commas and newlines as delimiters, and a custom
 * single-character delimiter declared as a "//[delim]\n" prefix (e.g. "//;\n1;2").
 */
export function add(numbers: string): number {
  if (numbers === "") {
    return 0;
  }

  let delimiters = /[,\n]/;
  let body = numbers;

  if (numbers.startsWith("//")) {
    const newlineIndex = numbers.indexOf("\n");
    const custom = numbers.slice(2, newlineIndex);
    body = numbers.slice(newlineIndex + 1);
    delimiters = new RegExp(`[,\n${escapeForRegex(custom)}]`);
  }

  return body
    .split(delimiters)
    .map((token) => Number(token))
    .reduce((sum, n) => sum + n, 0);
}

function escapeForRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Dependency 1: records what the calculator did.
 * You cannot modify this interface — substitute it in your tests.
 */
export interface Logger {
  log(message: string): void;
}

/**
 * Dependency 2: raises the alarm when something goes wrong.
 * You cannot modify this interface — substitute it in your tests.
 */
export interface Alerter {
  notify(message: string): void;
}
