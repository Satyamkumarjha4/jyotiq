const CATEGORY_CHART_MAP = {
  career: ["birth_chart", "dasha", "divisional_d10"],
  love: ["birth_chart", "divisional_d9", "moon_chart"],
  travel: ["transit", "dasha"],
  wealth: ["birth_chart", "divisional_d2", "dasha"],
  general: ["birth_chart", "planets", "ascendant"]
};

function chartsForCategory(category) {
  return CATEGORY_CHART_MAP[category] || CATEGORY_CHART_MAP["general"];
}

module.exports = { chartsForCategory };
