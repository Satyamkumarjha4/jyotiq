// src/utils/S_snapshotBuilder.js

function cleanPlanets(planets = []) {
  return planets.map(p => ({
    name: p.name,
    sign: p.sign,
    house: p.house,
    position: p.position,
    nakshatra: p.nakshatra
  }));
}

function cleanDivisionalChart(chart = {}) {
  return {
    ascendant: chart.ascendant?.sign,
    houses: chart.houses || {},
    planets: cleanPlanets(chart.planets || [])
  };
}

function buildSnapshot(charts) {
  if (!charts) {
    return {
      short: "No chart data available.",
      essentials: {},
      fullCharts: {}
    };
  }

  const birth = charts.birth_chart || {};
  const dasha = charts.dasha || {};
  const transit = charts.transit || {};
  const divisional = charts.divisional_charts || {};

  // ---------------------------
  // SHORT SUMMARY (for LLM)
  // ---------------------------
  const asc = birth.ascendant?.sign;
  const sun = birth.planets?.find(p => p.name === "Sun")?.sign;
  const moon = birth.planets?.find(p => p.name === "Moon")?.sign;
  const currentDasha = dasha?.dasha_list?.[0]?.maha_dasha_planet;

  const short = `Ascendant ${asc}, Sun in ${sun}, Moon in ${moon}, Current Dasha: ${currentDasha}`;

  // ---------------------------
  // ESSENTIALS (for prompt)
  // ---------------------------
  const essentials = {
    ascendant: asc,
    sunSign: sun,
    moonSign: moon,
    currentDasha,
    birthNakshatra: charts.birth_nakshatra_lord,
    dominantPlanets: {
      benefics: ["Jupiter", "Venus", "Mercury", "Moon"],
      malefics: ["Saturn", "Mars", "Rahu", "Ketu"]
    }
  };

  // ---------------------------
  // FULL PROCESSED CHART DATA
  // ---------------------------
  const fullCharts = {
    birth_chart: {
      ascendant: birth.ascendant?.sign,
      houses: birth.houses,
      planets: cleanPlanets(birth.planets),
      yogas: birth.yogas || {},
      chara_karakas: birth.chara_karakas || {},
      tithi_pravesh: birth.tithi_pravesh
    },
    dasha: dasha,
    doshas: charts.doshas || {},
    transit: transit,
    special_lagnas: charts.special_lagnas || {},
    divisional_charts: Object.fromEntries(
      Object.entries(divisional).map(([key, value]) => [
        key,
        cleanDivisionalChart(value)
      ])
    )
  };

  return {
    short,
    essentials,
    fullCharts
  };
}

module.exports = { buildSnapshot };
