function buildSnapshot(charts) {
  const birth = charts.birth_chart;
  const dasha = charts.dasha;
  const d9 = charts.divisional_d9;
  const d10 = charts.divisional_d10;

  const summary = {};

  if (birth) {
    summary.ascendant = birth.ascendant?.sign;
    summary.sun = birth.planets?.find(p => p.name === "Sun")?.sign;
    summary.moon = birth.planets?.find(p => p.name === "Moon")?.sign;
  }

  if (dasha) {
    summary.currentDasha = dasha.dasha_list?.[0]?.maha_dasha_planet;
  }

  return {
    short: `Ascendant ${summary.ascendant}, Sun in ${summary.sun}, Moon in ${summary.moon}, Current Dasha: ${summary.currentDasha}`,
    essentials: summary
  };
}

module.exports = { buildSnapshot };
