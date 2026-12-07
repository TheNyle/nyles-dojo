type Game = string;
type Score = number;

// Handling a strike bonus
// At the point of total score, we do 10 minus the previous roll


export const bowling = (game: string): number => {
  let totalScore = 0;
  const scores = game.split(" ").join("").split("");
  
  for (let i = 0; i < scores.length; i++) {    
    if (scores[i] === '-') {
      continue;
    }

    const next = i + 1;

    if (scores[i] === 'X') {
      // Where we define something as a number,
      // replace that definition so that if it's not a number, it returns a number
      const sanitiseScore = (score: string) => isNaN(Number(score)) ? 0 : Number(score);
      const nextScore = sanitiseScore(scores[next]);
      const futureScore = sanitiseScore(scores[next + 1]);
      

      totalScore += 10 + nextScore + futureScore;
      continue;
    }

    if (scores[i] === '/') {      
      const prev = i - 1;
      totalScore += 10 - Number(scores[prev]);

      if (scores[next] !== '-') {
        totalScore += Number(scores[next]);
      }

      continue;
    }
    
    totalScore += Number(scores[i]);
  }

  return totalScore;
};

