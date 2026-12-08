// Officielle 2026 tariffer for N1 (C-kunder, Tarifmodel 3.0) + Energinet + Statens elafgift
// Kilde N1: https://n1.dk/gaeldende-priser (gældende fra 1. januar 2026, inkl. 25% moms)
// Kilde Energinet: Transmissionsnettarif (4,30 øre) + Systemtarif (7,20 øre) ex. moms = 14,38 øre/kWh inkl. moms

export const N1_TARIFFS_2026 = {
  summer: {
    label: 'Sommer (apr–sep)',
    low: 0.1098,  // 10,98 øre/kWh inkl. moms (kl. 00–06)
    high: 0.1647, // 16,47 øre/kWh inkl. moms (kl. 06–17 og 21–24)
    peak: 0.4283  // 42,83 øre/kWh inkl. moms (kl. 17–21)
  },
  winter: {
    label: 'Vinter (okt–mar)',
    low: 0.1098,  // 10,98 øre/kWh inkl. moms (kl. 00–06)
    high: 0.3295, // 32,95 øre/kWh inkl. moms (kl. 06–17 og 21–24)
    peak: 0.9884  // 98,84 øre/kWh inkl. moms (kl. 17–21)
  }
};

// Energinet transmission + systemtarif (11,50 øre ex. moms = 14,38 øre inkl. moms)
export const ENERGINET_TARIFF_INCL_VAT = 0.1438;

// Statens elafgift i 2026 (EU-minimum: 1,00 øre ex. moms = 1,25 øre inkl. moms)
export const STATE_EL_TAX_INCL_VAT = 0.0125;

export const TARIFF_BAND_META = {
  low: { id: 'low', label: 'Lavlast', hours: '00–06' },
  high: { id: 'high', label: 'Højlast', hours: '06–17 / 21–24' },
  peak: { id: 'peak', label: 'Spidslast', hours: '17–21' }
};

/**
 * Sommerperiode hos N1 er april–september (måned 4–9); vinterperiode er oktober–marts.
 */
export function getSeasonForMonth(monthNum = 12) {
  return monthNum >= 4 && monthNum <= 9 ? 'summer' : 'winter';
}

/**
 * Tarifmodel 3.0 tidsbånd:
 * - Lavlast: 00:00–06:00
 * - Spidslast: 17:00–21:00
 * - Højlast: 06:00–17:00 og 21:00–24:00
 */
export function getTariffBandForHour(hourNum = 12) {
  if (hourNum >= 0 && hourNum < 6) return 'low';
  if (hourNum >= 17 && hourNum < 21) return 'peak';
  return 'high';
}

export function getN1TariffBreakdown({
  hourNum = 12,
  monthNum = 12,
  bandOverride = null,
  seasonOverride = null
} = {}) {
  const season = seasonOverride || getSeasonForMonth(monthNum);
  const seasonCfg = N1_TARIFFS_2026[season] || N1_TARIFFS_2026.winter;
  const band = bandOverride && TARIFF_BAND_META[bandOverride] ? bandOverride : getTariffBandForHour(hourNum);
  const meta = TARIFF_BAND_META[band];

  const n1TariffInclVat = seasonCfg[band];
  const energinetInclVat = ENERGINET_TARIFF_INCL_VAT;
  const stateTaxInclVat = STATE_EL_TAX_INCL_VAT;
  const totalTariffAndTaxInclVat = Number(
    (n1TariffInclVat + energinetInclVat + stateTaxInclVat).toFixed(4)
  );
  const totalTariffAndTaxExVat = Number((totalTariffAndTaxInclVat / 1.25).toFixed(4));

  return {
    season,
    seasonLabel: seasonCfg.label,
    band,
    bandLabel: meta.label,
    bandHours: meta.hours,
    n1TariffInclVat,
    energinetInclVat,
    stateTaxInclVat,
    totalTariffAndTaxInclVat,
    totalTariffAndTaxExVat
  };
}

/**
 * Samlet forbrugerpris i stikkontakten (kr./kWh inkl. 25% moms)
 * = (rå spotpris ex. moms * 1,25) + N1 nettarif (inkl. moms) + Energinet (inkl. moms) + 1 øre elafgift (inkl. moms)
 */
export function calculateConsumerHomePriceN1(spotExVat = 0, options = {}) {
  const breakdown = getN1TariffBreakdown(options);
  const spotInclVat = Math.max(0, spotExVat) * 1.25;
  return Number((spotInclVat + breakdown.totalTariffAndTaxInclVat).toFixed(2));
}
