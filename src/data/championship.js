export const myTeamId = "lnmiit";

/** Mock cumulative category points, previous rank and points earned in the last round. */
function team(id, name, previousRank, pointsGained, flagship, club, fun, bonus) {
  return { id, name, previousRank, pointsGained, breakdown: { flagship, club, fun, bonus } };
}

export const teams = [
  team("mnit", "MNIT Jaipur", 2, 180, 820, 520, 220, 100),
  team("bits", "BITS Pilani", 1, 65, 780, 510, 210, 90),
  team("iitj", "IIT Jodhpur", 4, 120, 750, 490, 180, 80),
  team("muj", "Manipal Jaipur", 3, 40, 710, 460, 190, 85),
  team("nitkkr", "NIT Kurukshetra", 7, 150, 650, 420, 210, 70),
  team("thapar", "Thapar Institute", 5, 45, 620, 415, 200, 80),
  team("pec", "PEC Chandigarh", 6, 35, 580, 410, 180, 70),
  team("jecrc", "JECRC Jaipur", 8, 80, 540, 380, 180, 60),
  team("iitbhu", "IIT BHU", 10, 110, 510, 370, 175, 60),
  team("rtu", "RTU Kota", 9, 50, 490, 365, 165, 55),
  team("nitd", "NIT Delhi", 12, 95, 460, 355, 145, 60),
  team("lnmiit", "LNMIIT Jaipur", 11, 55, 455, 335, 145, 50),
  team("poornima", "Poornima Jaipur", 13, 30, 405, 310, 130, 45),
];
