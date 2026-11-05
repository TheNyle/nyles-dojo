/** @type {import('jest').Config} **/
module.exports = {
  testEnvironment: "node",
  // ts-jest type-checks every test file before running it, so a test that
  // violates an interface in task.ts fails instead of silently passing.
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { diagnostics: true }],
  },
};
