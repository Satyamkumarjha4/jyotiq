// utils/S_snapshotBuilder.js

function cleanPlanet(p) {
  return {
    name: p.name,
    sign: p.sign,
    house: p.house,
    position: p.position,
    nakshatra: p.nakshatra,
  };
}

function detectAscendant(py) {
  if (!py?.data?.birth_chart?.ascendant) return "Unknown";

  const raw = py.data.birth_chart.ascendant;

  if (typeof raw === "string") return raw;

  if (typeof raw.sign === "string") return raw.sign;

  return "Unknown";
}

function detectSun(py) {
  const planets = py?.data?.birth_chart?.planets || [];
  const sun = planets.find((p) => p.name === "Sun");
  return sun?.sign || "Unknown";
}

function detectMoon(py) {
  const planets = py?.data?.birth_chart?.planets || [];
  const moon = planets.find((p) => p.name === "Moon");
  return moon?.sign || "Unknown";
}

function buildSnapshot(pyhora) {
  const asc = detectAscendant(pyhora);
  const sun = detectSun(pyhora);
  const moon = detectMoon(pyhora);

  return {
    short: `Ascendant ${asc}, Sun in ${sun}, Moon in ${moon}`,

    essentials: {
      ascendant: asc,
      sunSign: sun,
      moonSign: moon,
    },

    fullCharts: pyhora.data || {},
  };
}

module.exports = { buildSnapshot };
