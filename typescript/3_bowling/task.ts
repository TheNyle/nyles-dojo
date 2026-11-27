type Game = string;
type Score = number;

export const bowling = (game: string): number => {
  let totalScore = 0;
  const scores = game.split(" ").join("").split("");

  for (let i = 0; i < scores.length; i++) {
    if (scores[i] === '-') {
      continue;
    }
    if (scores[i] === '/') {
      const prev = i - 1;
      totalScore += 10 - Number(scores[prev]);
      continue;
    }
    totalScore += Number(scores[i]);
  }

  return totalScore;
};
