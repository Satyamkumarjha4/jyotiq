// src/services/S_pyjhora.js

const axios = require("axios");
const OperationLog = require("../models/S_OperationLog");
const { logOperation } = require("../utils/operationLog");

function extractTime(dateObj) {
  // Convert Date object → "HH:MM:SS"
  try {
    const d = new Date(dateObj);
    return d.toTimeString().slice(0, 8);
  } catch (e) {
    return "00:00:00";
  }
}

function extractDate(dateObj) {
  // Convert Date → "YYYY-MM-DD"
  try {
    const d = new Date(dateObj);
    return d.toISOString().split("T")[0];
  } catch (e) {
    return null;
  }
}

// Category → chart requirements mapping
const CATEGORY_CHART_MAP = {
  career: ["birth_chart", "divisional_charts", "dasha"],
  love: ["birth_chart", "divisional_charts", "dasha"],
  travel: ["transit", "dasha"],
  wealth: ["birth_chart", "divisional_charts", "dasha"],
  health: ["birth_chart", "divisional_charts", "dasha"],
  general: ["birth_chart", "divisional_charts"]
};

function chartsForCategory(category) {
  return CATEGORY_CHART_MAP[category] || CATEGORY_CHART_MAP.general;
}

async function fetchChartsFromPyHora(userData, category, sessionId = null) {
  try {
    const birthDate = extractDate(userData.birth_date);
    const birthTime = extractTime(userData.birth_time);

    const body = {
      name: userData.name || "User",
      birth_date: birthDate,
      birth_time: birthTime,
      birth_place: userData.birth_place,
      latitude: Number(userData.latitude),
      longitude: Number(userData.longitude),
      tz_offset: Number(userData.tz_offset),
      birth_chart: 1,
      divisional_charts: 1,
      chart_types: ["d2", "d3", "d4", "d7", "d9", "d10"],
      special_lagnas: 1,
      transit: 1,
      dasha: 1,
      doshas: 1,
      tithi_pravesh_year: new Date().getFullYear()
    };

    logOperation({
      sessionId,
      level: "info",
      event: "pyhora_request",
      message: "Sending request to PyHora API",
      meta: { body }
    });

    const response = await axios.post(
      "https://app.astroraag.com/api/pyjhora-features",
      body,
      { timeout: 25000 }
    );

    if (!response.data?.data) {
      throw new Error("Invalid PyHora response format");
    }

    const raw = response.data.data;

    logOperation({
      sessionId,
      level: "info",
      event: "pyhora_response",
      message: "Received raw chart data from PyHora",
      meta: raw
    });

    // REMOVE heavy icons to reduce payload
    if (raw.birth_chart?.planets) {
      raw.birth_chart.planets = raw.birth_chart.planets.map(p => ({
        name: p.name,
        sign: p.sign,
        house: p.house,
        nakshatra: p.nakshatra,
        position: p.position
      }));
    }

    return raw;

  } catch (err) {
    logOperation({
      sessionId,
      level: "error",
      event: "pyhora_error",
      message: err.message,
      meta: { stack: err.stack }
    });

    throw err;
  }
}

module.exports = {
  fetchChartsFromPyHora,
  chartsForCategory
};
