// services/S_pyjhora.js
const axios = require("axios");

function normalizeTime(timeStr) {
  if (!timeStr) return "00:00:00";

  // If "21:30" → "21:30:00"
  if (/^\d{2}:\d{2}$/.test(timeStr)) {
    return `${timeStr}:00`;
  }

  // If already "21:30:00"
  if (/^\d{2}:\d{2}:\d{2}$/.test(timeStr)) {
    return timeStr;
  }

  return "00:00:00";
}

async function fetchChartsFromPyHora(input, mode = "NORMAL") {
  try {
    const pyhoraPayload = {
      name: input.name,
      birth_date: input.birth_date,
      birth_time: normalizeTime(input.birth_time),
      birth_place: input.birth_place,
      latitude: input.latitude,
      longitude: input.longitude,

      // ALWAYS FIX TZ OFFSET → PYHORA does not accept negative for Indian zones
      tz_offset: 5.5,

      birth_chart: 1,
      divisional_charts: 1,
      chart_types: input.chart_types,
      special_lagnas: 1,
      transit: 1,
      dasha: 1,
      doshas: 1,
      tithi_pravesh_year: input.tithi_pravesh_year,
    };

    console.log(`🔥 PYHORA ${mode} MODE FINAL PAYLOAD:`, pyhoraPayload);

    const response = await axios.post(
      "https://app.astroraag.com/api/pyjhora-features",
      pyhoraPayload,
      { timeout: 35000 }
    );

    return response.data;
  } catch (err) {
    console.error("❌ PYHORA ERROR:", err);
    throw err;
  }
}

module.exports = { fetchChartsFromPyHora };
