import { bowling } from "./task";

describe("bowling", () => {
  test.skip("returns 0 when no pins are knocked down for a whole game", () => {
    expect(bowling("-- -- -- -- -- -- -- -- -- --")).toBe(0);
  });

  test.skip("returns the total of a game with no misses, spares or strikes", () => {
    expect(bowling("11 11 11 11 11 11 11 11 11 11")).toBe(20);
  });

  test.skip("returns the total of a game with no misses, spares or strikes", () => {
    expect(bowling("22 22 22 22 22 22 22 22 22 22")).toBe(40);
  });

  test.skip("returns the total of a game when there is a combination of points and misses", () => {
    expect(bowling("9- 9- 9- 9- 9- 9- 9- 9- 9- 9-")).toBe(90);
  });

  test.skip("returns the total of a game that starts with a spare", () => {
    expect(bowling("5/ -- -- -- -- -- -- -- -- --")).toBe(10);
  });

  test.skip("includes the bonus from a spare", () => {
    expect(bowling("5/ 5- -- -- -- -- -- -- -- --")).toBe(20);
  });

  test.skip("returns the total of a game with every roll is a strike", () => {
    expect(bowling("X -- -- -- -- -- -- -- -- --")).toBe(10);
   });
  
  test.skip("returns the total of a game with a strike followed by a score of 5", () => {
    expect(bowling("X 5- -- -- -- -- -- -- -- --")).toBe(20);
  });

  test.skip("returns the total of a game with a strike followed by a score of 5 then 4", () => {
    expect(bowling("X 54 -- -- -- -- -- -- -- --")).toBe(28);
  });

  test("returns the total of a game with a strike followed by a score of 5 then a spare", () => {
    expect(bowling("X 5/ -- -- -- -- -- -- -- --")).toBe(30);
  });
});
