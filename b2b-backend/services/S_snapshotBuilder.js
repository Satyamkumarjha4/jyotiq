// src/utils/snapshotBuilder.js
// Deterministic snapshot builder; adjust to match your Prisma fields.
function buildPlainEnglishSnapshotFromKundli(kundli) {
  if (!kundli) return { short: "No kundli available.", essentials: {} };

  const lagna = kundli.lagna || kundli.ascendant || kundli.lagnaSign || null;
  const moon = kundli.moon || kundli.moonSign || kundli.moon_in || null;
  const currentDasha = kundli.currentDasha || (kundli.dasha && kundli.dasha.current) || null;
  const majorYogas = kundli.majorYogas || kundli.yogas || kundli.yoga || [];

  const essentials = { lagna, moonSign: moon, currentDasha, majorYogas };

  const pieces = [];
  if (lagna) pieces.push(`Lagna: ${lagna}`);
  if (moon) pieces.push(`Moon: ${moon}`);
  if (currentDasha) pieces.push(`Dasha: ${currentDasha}`);
  if (Array.isArray(majorYogas) && majorYogas.length) pieces.push(`Yogas: ${majorYogas.join(", ")}`);

  const short = pieces.length ? pieces.join(" • ") : "Kundli summary not available.";

  return { short, essentials };
}

module.exports = { buildPlainEnglishSnapshotFromKundli };
