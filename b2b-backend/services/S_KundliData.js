// src/services/S_kundliDataService.js

const prisma = require("../config/prismaClient");

/**
 * Fetch all four kundli-related SQL tables using ONLY userId.
 * Returns a clean unified object.
 */
async function getKundliDataForUser(userId) {
  if (!userId) throw new Error("userId is required");

  const [birthChart, dasha, divisional, navatara] = await Promise.all([
    prisma.birth_chart_data.findFirst({
      where: { user_id: userId },
    }),

    prisma.dasha_data.findFirst({
      where: { user_id: userId },
    }),

    prisma.divisional_chart_data.findMany({
      where: { user_id: userId },
    }),

    prisma.navatara_data.findFirst({
      where: { user_id: userId },
    }),
  ]);
  console.log("Divisional Charts:", divisional);
  return {
    birthChart,
    dasha,
    divisional,
    navatara,
  };
}

module.exports = { getKundliDataForUser };
