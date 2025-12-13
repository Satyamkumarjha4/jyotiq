const axios = require("axios");

async function fetchChartsFromPyJhora(userData, sessionCategory) {

  const body = {
    name: userData.name,
    birth_date: userData.birth_date,
    birth_time: userData.birth_time,
    birth_place: userData.birth_place,
    latitude: Number(userData.latitude),
    longitude: Number(userData.longitude),
    tz_offset: Number(userData.tz_offset),

    birth_chart: 1,
    divisional_charts: 1,
    chart_types: ["d2", "d9", "d10"],
    special_lagnas: 1,
    transit: 1,
    dasha: 1,
    doshas: 1,
    tithi_pravesh_year: new Date().getFullYear(),
  };

  // Modify chart_types based on category
  if (sessionCategory === "career") body.chart_types = ["d10"];
  if (sessionCategory === "love") body.chart_types = ["d9"];
  if (sessionCategory === "travel") body.transit = 1;

  const { data } = await axios.post(
    "https://app.astroraag.com/api/pyjhora-features",
    body
  );

  return data.data;   // Clean response
}

module.exports = { fetchChartsFromPyJhora };
