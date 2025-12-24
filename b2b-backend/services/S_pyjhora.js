/**
 * PyJHora Service (FINAL – FIXED)
 * --------------------------------
 * Responsibilities:
 * - Prepare correct PyJHora request body
 * - Split birth date & time from DB format
 * - Call PyJHora API
 * - Validate response correctly
 * - Provide clean logs for debugging
 */

const fetch = global.fetch;

/* --------------------------------------------------
   CATEGORY → REQUIRED CHARTS
-------------------------------------------------- */
const CATEGORY_CHART_MAP = {
  general: {
    birth_chart: 1,
    dasha: 1
  },

  career: {
    birth_chart: 1,
    divisional_charts: 1,
    chart_types: ["d10"]
  },

  love: {
    birth_chart: 1,
    divisional_charts: 1,
    chart_types: ["d9"]
  },

  health: {
    birth_chart: 1,
    yogas: 1,
    dasha: 1
  },

  wealth: {
    birth_chart: 1,
    divisional_charts: 1,
    chart_types: ["d2"]
  },

  travel: {
    birth_chart: 1,
    transit: 1
  }
};

/* --------------------------------------------------
   Helper: Split Birth Date & Time
   DB format: "1981-10-05 13:02:00"
-------------------------------------------------- */
function splitBirthDateTime(birthDateTime) {
  if (!birthDateTime) {
    throw new Error("BIRTH_DATETIME_MISSING");
  }

  // Case 1: DB string "YYYY-MM-DD HH:mm:ss"
  if (typeof birthDateTime === "string") {
    const parts = birthDateTime.split(" ");
    if (parts.length !== 2) {
      throw new Error("INVALID_BIRTH_DATETIME_FORMAT");
    }

    return {
      birth_date: parts[0],
      birth_time: parts[1]
    };
  }

  // Case 2: Date object fallback
  const iso = new Date(birthDateTime).toISOString();
  return {
    birth_date: iso.split("T")[0],
    birth_time: iso.split("T")[1].slice(0, 8)
  };
}

/* --------------------------------------------------
   Fetch Charts from PyJHora
-------------------------------------------------- */
async function fetchChartsFromPyHora(user, category) {
  console.log("🟡 [PYJHORA] Fetching charts");
  console.log("🟡 [PYJHORA] Category:", category);
  console.log("🟡 [PYJHORA] Raw user input:", user);

  if (!CATEGORY_CHART_MAP[category]) {
    throw new Error(`INVALID_CATEGORY: ${category}`);
  }

  // 🔥 SINGLE SOURCE OF TRUTH FOR DATE & TIME
  const sourceDateTime = user.birth_time || user.birth_date;
  const { birth_date, birth_time } = splitBirthDateTime(sourceDateTime);

  const requestBody = {
    name: user.name,
    birth_date,
    birth_time,
    birth_place: user.birth_place,
    latitude: user.latitude,
    longitude: user.longitude,
    tz_offset: user.tz_offset,

    ...CATEGORY_CHART_MAP[category],
    tithi_pravesh_year: new Date().getFullYear()
  };

  console.log("🟣 [PYJHORA] REQUEST BODY:");
  console.log(JSON.stringify(requestBody, null, 2));

  const startTime = Date.now();

  const response = await fetch(
    "https://app.astroraag.com/api/pyjhora-features",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    }
  );

  const json = await response.json();

  console.log("🟢 [PYJHORA] RESPONSE:");
  console.log(JSON.stringify(json, null, 2));
  console.log("⏱ [PYJHORA] LATENCY:", Date.now() - startTime, "ms");

  /* --------------------------------------------------
     ✅ FINAL RESPONSE VALIDATION
     PyJHora rules:
     - Ignore `status`
     - Trust non-empty `data`
  -------------------------------------------------- */
  if (!json || !json.data || Object.keys(json.data).length === 0) {
    console.error("🔴 [PYJHORA] Empty or invalid data:", json);
    throw new Error("PYJHORA_API_FAILED");
  }

  // Optional warning (do NOT fail)
  if (json.message && json.message.toLowerCase().includes("invalid")) {
    console.warn("⚠️ [PYJHORA] Warning message:", json.message);
  }

  return json.data;
}

module.exports = {
  fetchChartsFromPyHora
};
