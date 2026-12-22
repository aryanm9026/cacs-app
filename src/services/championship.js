import { festivalApi } from "./api.js";

/** Resolves to the top ten plus the selected team's full row, including its gap to the next rank. */
export async function getChampionship() {
  const { teams, myTeamId } = await festivalApi.getStandings();
  const ranked = teams
    .map((team) => ({
      ...team,
      breakdown: { ...team.breakdown },
      score: Object.values(team.breakdown).reduce((sum, points) => sum + points, 0),
    }))
    .sort((a, b) => b.score - a.score || a.previousRank - b.previousRank)
    .map((team, index, ordered) => ({
      ...team,
      rank: index + 1,
      rankDelta: team.previousRank - (index + 1),
      gapToNext: index ? ordered[index - 1].score - team.score : 0,
    }));

  return {
    topTen: ranked.slice(0, 10),
    myTeam: ranked.find((team) => team.id === myTeamId),
  };
}
