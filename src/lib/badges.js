export const badgeCatalog = [
  { id: "dragon", name: "Dragon Badge", image: "/badges/dragon.png" },
  { id: "electric", name: "Electric Badge", image: "/badges/electric.png" },
  { id: "fighting", name: "Fighting Badge", image: "/badges/fighting.png" },
  { id: "fire", name: "Fire Badge", image: "/badges/fire.png" },
  { id: "ice", name: "Ice Badge", image: "/badges/ice.png" },
  { id: "poison", name: "Poison Badge", image: "/badges/poison.png" },
  { id: "psychic", name: "Psychic Badge", image: "/badges/psychic.png" },
  { id: "steel", name: "Steel Badge", image: "/badges/steel.png" },
  { id: "water", name: "Water Badge", image: "/badges/water.png" }
];

export function normalizeBadges(input) {
  const earnedMap = new Map(
    Array.isArray(input)
      ? input.map((badge) => [badge.id, Boolean(badge.earned)])
      : []
  );

  return badgeCatalog.map((badge) => ({
    ...badge,
    earned: earnedMap.get(badge.id) ?? false
  }));
}

export function createBadgeSummary(input, storageMode = "memory") {
  const badges = normalizeBadges(input);
  const earnedCount = badges.filter((badge) => badge.earned).length;

  return {
    badges,
    earnedCount,
    totalCount: badges.length,
    updatedAt: new Date().toISOString(),
    storageMode
  };
}
