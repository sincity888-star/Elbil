import { NextResponse } from 'next/server';
import { getN1TariffBreakdown, calculateConsumerHomePriceN1 } from '../../../utils/tariffs';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// In-memory cache pr. dansk dato + prisområde (dagens priser ligger fast hele dagen)
const DAY_PRICE_CACHE = new Map();
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 timer

// Realistisk backup døgnkurve hvis både Energi Data Service og elprisenligenu.dk er utilgængelige
const FALLBACK_HOURS = [
  { hour: '00:00', spot: 0.38 }, { hour: '01:00', spot: 0.36 },
  { hour: '02:00', spot: 0.39 }, { hour: '03:00', spot: 0.40 },
  { hour: '04:00', spot: 0.36 }, { hour: '05:00', spot: 0.34 },
  { hour: '06:00', spot: 0.42 }, { hour: '07:00', spot: 0.45 },
  { hour: '08:00', spot: 0.23 }, { hour: '09:00', spot: 0.15 },
  { hour: '10:00', spot: 0.05 }, { hour: '11:00', spot: 0.00 },
  { hour: '12:00', spot: 0.00 }, { hour: '13:00', spot: 0.01 },
  { hour: '14:00', spot: 0.01 }, { hour: '15:00', spot: 0.01 },
  { hour: '16:00', spot: 0.15 }, { hour: '17:00', spot: 0.52 },
  { hour: '18:00', spot: 0.65 }, { hour: '19:00', spot: 0.58 },
  { hour: '20:00', spot: 0.58 }, { hour: '21:00', spot: 0.56 },
  { hour: '22:00', spot: 0.48 }, { hour: '23:00', spot: 0.42 }
];

function getDanishTimeParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Copenhagen',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(date);

  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }

  const year = map.year;
  const month = map.month;
  const day = map.day;
  const hourStr = map.hour === '24' ? '00' : map.hour;
  const minuteNum = parseInt(map.minute, 10) || 0;
  const quarterMinute = String(Math.floor(minuteNum / 15) * 15).padStart(2, '0');

  const danishDateStr = `${year}-${month}-${day}`;
  const nextUtc = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day) + 1));
  const nextDanishDateStr = nextUtc.toISOString().slice(0, 10);

  return {
    year,
    month,
    monthNum: parseInt(month, 10),
    day,
    danishDateStr,
    nextDanishDateStr,
    hourStr,
    hourNum: parseInt(hourStr, 10),
    minuteNum,
    quarterMinute,
    currentHourKey: `${danishDateStr}T${hourStr}`,
    currentQuarterKey: `${danishDateStr}T${hourStr}:${quarterMinute}`,
    intervalLabel: `${hourStr}:${quarterMinute}`
  };
}

function calcSpotInklMoms(spotKwh) {
  return Number((Math.max(0, spotKwh) * 1.25).toFixed(2));
}

function buildHourEntry(dateKey, hourNum, avgSpot, monthNum) {
  const tariff = getN1TariffBreakdown({ hourNum, monthNum });
  return {
    dateKey,
    hour: `${String(hourNum).padStart(2, '0')}:00`,
    hourNumber: hourNum,
    spotPriceKwh: avgSpot,
    consumerPriceHome: calculateConsumerHomePriceN1(avgSpot, { hourNum, monthNum }),
    tariffBand: tariff.band,
    tariffLabel: tariff.bandLabel,
    n1TariffInclVat: tariff.n1TariffInclVat
  };
}

function finalizeHours(rawHours, timeParts) {
  const minPrice = Math.min(...rawHours.map((h) => h.consumerPriceHome));
  return rawHours.map((h) => ({
    ...h,
    isCurrent:
      h.dateKey === timeParts.currentHourKey ||
      (h.dateKey.startsWith(timeParts.danishDateStr) && h.hourNumber === timeParts.hourNum),
    isLowest: h.consumerPriceHome <= minPrice + 0.08
  }));
}

async function fetchFromEnergiDataService(area, timeParts) {
  const url = `https://api.energidataservice.dk/dataset/DayAheadPrices?start=${timeParts.danishDateStr}T00:00&end=${timeParts.nextDanishDateStr}T00:00&filter=%7B%22PriceArea%22%3A%22${area}%22%7D&sort=TimeDK%20asc`;

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error(`EDS HTTP ${response.status}`);
  }

  const json = await response.json();
  const records = json.records || [];
  if (records.length === 0) {
    throw new Error('EDS returned 0 records for today');
  }

  const quarters = new Map();
  const hourMap = new Map();

  for (const r of records) {
    if (!r.TimeDK || r.DayAheadPriceDKK === undefined || r.DayAheadPriceDKK === null) continue;
    const spotKwh = Number((Number(r.DayAheadPriceDKK) / 1000).toFixed(3));
    const quarterKey = r.TimeDK.slice(0, 16); // 'YYYY-MM-DDTHH:MM'
    const hourKey = r.TimeDK.slice(0, 13);    // 'YYYY-MM-DDTHH'
    const hourNum = parseInt(r.TimeDK.slice(11, 13), 10);
    const tariff = getN1TariffBreakdown({ hourNum, monthNum: timeParts.monthNum });

    quarters.set(quarterKey, {
      quarterKey,
      interval: r.TimeDK.slice(11, 16),
      spotKwh,
      consumerHomeKwh: calculateConsumerHomePriceN1(spotKwh, { hourNum, monthNum: timeParts.monthNum }),
      spotInklMomsKwh: calcSpotInklMoms(spotKwh),
      tariff
    });

    if (!hourMap.has(hourKey)) {
      hourMap.set(hourKey, {
        dateKey: hourKey,
        hourNumber: hourNum,
        spotSum: 0,
        count: 0
      });
    }
    const item = hourMap.get(hourKey);
    item.spotSum += spotKwh;
    item.count += 1;
  }

  const rawHours = Array.from(hourMap.values())
    .map((h) => {
      const avgSpot = Number((h.spotSum / h.count).toFixed(3));
      return buildHourEntry(h.dateKey, h.hourNumber, avgSpot, timeParts.monthNum);
    })
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  if (rawHours.length === 0) {
    throw new Error('EDS produced 0 hourly entries');
  }

  return {
    source: 'Energi Data Service (DayAheadPrices Live)',
    resolution: quarters.size > 24 ? '15min' : '1hour',
    quarters,
    rawHours
  };
}

async function fetchFromElprisenLigeNu(area, timeParts) {
  const url = `https://www.elprisenligenu.dk/api/v1/prices/${timeParts.year}/${timeParts.month}-${timeParts.day}_${area}.json`;
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error(`ElprisenLigeNu HTTP ${response.status}`);
  }

  const records = await response.json();
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('ElprisenLigeNu returned empty array');
  }

  const hourMap = new Map();
  for (const r of records) {
    if (!r.time_start || r.DKK_per_kWh === undefined || r.DKK_per_kWh === null) continue;
    const hourKey = r.time_start.slice(0, 13);
    const hourNum = parseInt(r.time_start.slice(11, 13), 10);
    const spotKwh = Number(Number(r.DKK_per_kWh).toFixed(3));

    if (!hourMap.has(hourKey)) {
      hourMap.set(hourKey, {
        dateKey: hourKey,
        hourNumber: hourNum,
        spotSum: 0,
        count: 0
      });
    }
    const item = hourMap.get(hourKey);
    item.spotSum += spotKwh;
    item.count += 1;
  }

  const rawHours = Array.from(hourMap.values())
    .map((h) => {
      const avgSpot = Number((h.spotSum / h.count).toFixed(3));
      return buildHourEntry(h.dateKey, h.hourNumber, avgSpot, timeParts.monthNum);
    })
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  if (rawHours.length === 0) {
    throw new Error('ElprisenLigeNu produced 0 hourly entries');
  }

  return {
    source: 'ElprisenLigeNu (Live)',
    resolution: '1hour',
    quarters: new Map(),
    rawHours
  };
}

export async function GET(request) {
  let area = 'DK1';
  try {
    const { searchParams } = new URL(request.url);
    if ((searchParams.get('area') || '').toUpperCase() === 'DK2') {
      area = 'DK2';
    }
  } catch (e) {}

  const timeParts = getDanishTimeParts(new Date());
  const cacheKey = `${timeParts.danishDateStr}_${area}`;
  const priceAreaLabel =
    area === 'DK2' ? 'DK2 (Østdanmark / Sjælland)' : 'DK1 (Vestdanmark / Jylland & Fyn)';
  const currentTariff = getN1TariffBreakdown({
    hourNum: timeParts.hourNum,
    monthNum: timeParts.monthNum
  });

  let dayDataset = null;
  const cached = DAY_PRICE_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    dayDataset = cached;
  } else {
    try {
      const eds = await fetchFromEnergiDataService(area, timeParts);
      dayDataset = { ...eds, fetchedAt: Date.now() };
      DAY_PRICE_CACHE.set(cacheKey, dayDataset);
    } catch (edsErr) {
      console.warn(`EDS fetch failed (${edsErr.message}), trying ElprisenLigeNu...`);
      try {
        const eln = await fetchFromElprisenLigeNu(area, timeParts);
        dayDataset = { ...eln, fetchedAt: Date.now() };
        DAY_PRICE_CACHE.set(cacheKey, dayDataset);
      } catch (elnErr) {
        console.warn(`ElprisenLigeNu fetch failed (${elnErr.message}), using fallback.`);
      }
    }
  }

  if (dayDataset) {
    const hours = finalizeHours(dayDataset.rawHours, timeParts);
    const currentHourRecord =
      hours.find((h) => h.isCurrent) ||
      hours.find((h) => h.hourNumber === timeParts.hourNum) ||
      hours[hours.length - 1];

    const quarterRecord = dayDataset.quarters?.get(timeParts.currentQuarterKey);
    const spotKwh = quarterRecord ? quarterRecord.spotKwh : currentHourRecord.spotPriceKwh;
    const consumerHomeKwh = quarterRecord
      ? quarterRecord.consumerHomeKwh
      : currentHourRecord.consumerPriceHome;
    const spotInklMomsKwh = quarterRecord
      ? quarterRecord.spotInklMomsKwh
      : calcSpotInklMoms(spotKwh);
    const interval = quarterRecord ? quarterRecord.interval : currentHourRecord.hour;
    const activeTariff = quarterRecord?.tariff || currentTariff;

    const avgSpot = Number(
      (hours.reduce((acc, h) => acc + h.spotPriceKwh, 0) / hours.length).toFixed(3)
    );
    const avgConsumerHome = Number(
      (hours.reduce((acc, h) => acc + h.consumerPriceHome, 0) / hours.length).toFixed(2)
    );

    return NextResponse.json(
      {
        success: true,
        isFallback: false,
        priceArea: priceAreaLabel,
        areaCode: area,
        tariffModel: 'N1 C-kunde 2026 (Tarifmodel 3.0)',
        source: dayDataset.source,
        danishTime: `${timeParts.currentQuarterKey}:00`,
        danishMonth: timeParts.monthNum,
        danishHour: timeParts.hourNum,
        updatedAt: new Date().toISOString(),
        currentPrice: {
          spotKwh,
          spotInklMomsKwh,
          consumerHomeKwh,
          hour: currentHourRecord.hour,
          interval,
          resolution: quarterRecord ? '15min' : dayDataset.resolution,
          tariff: activeTariff
        },
        averages: {
          avgSpotKwh: avgSpot,
          avgConsumerHomeKwh: avgConsumerHome
        },
        hours
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
        }
      }
    );
  }

  // Sidste udvej: Backup data (caches ikke)
  const rawFallbackHours = FALLBACK_HOURS.map((h) => {
    const hourNum = parseInt(h.hour.split(':')[0], 10);
    return buildHourEntry(
      `${timeParts.danishDateStr}T${String(hourNum).padStart(2, '0')}`,
      hourNum,
      h.spot,
      timeParts.monthNum
    );
  });

  const hours = finalizeHours(rawFallbackHours, timeParts);
  const currentRecord =
    hours.find((h) => h.isCurrent) || hours[timeParts.hourNum] || hours[0];

  return NextResponse.json(
    {
      success: true,
      isFallback: true,
      priceArea: priceAreaLabel,
      areaCode: area,
      tariffModel: 'N1 C-kunde 2026 (Tarifmodel 3.0)',
      source: 'Estimeret backup (live API midlertidigt utilgængeligt)',
      danishTime: `${timeParts.currentQuarterKey}:00`,
      danishMonth: timeParts.monthNum,
      danishHour: timeParts.hourNum,
      updatedAt: new Date().toISOString(),
      currentPrice: {
        spotKwh: currentRecord.spotPriceKwh,
        spotInklMomsKwh: calcSpotInklMoms(currentRecord.spotPriceKwh),
        consumerHomeKwh: currentRecord.consumerPriceHome,
        hour: currentRecord.hour,
        interval: currentRecord.hour,
        resolution: '1hour',
        tariff: currentTariff
      },
      averages: {
        avgSpotKwh: 0.28,
        avgConsumerHomeKwh: 0.98
      },
      hours
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
      }
    }
  );
}
