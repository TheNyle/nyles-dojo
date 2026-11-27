type Game = string;
type Score = number;

// Handling a spare bonus
// At the point of total score, we do 10 minus the previous roll


export const bowling = (game: string): number => {
  let totalScore = 0;
  const scores = game.split(" ").join("").split("");
  
  for (let i = 0; i < scores.length; i++) {    
    if (scores[i] === '-') {
      continue;
    }
    
    const next = i + 1;
    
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

