function buildSnapshot(rawCharts, category) {
  console.log("🔧 BUILDING SNAPSHOT FOR CATEGORY:", category);

  return {
    summary: `Kundali snapshot for ${category} discussion`,
    essentials: {
      ascendant: rawCharts.birth_chart.ascendant,
      planets: rawCharts.birth_chart.planets.map(p => ({
        name: p.name,
        sign: p.sign,
        house: p.house,
        nakshatra: p.nakshatra
      })),
      charaKarakas: rawCharts.birth_chart.chara_karakas
    },
    charts: rawCharts.divisional_charts || {},
  };
}

module.exports = { buildSnapshot };
