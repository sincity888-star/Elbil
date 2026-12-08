'use client';

import React from 'react';
import { Moon, Clock, CheckCircle2, AlertTriangle, BarChart2 } from 'lucide-react';
import { formatCurrency, formatPricePerKwh, formatPricePerKm } from '../utils/formatters';

export default function SmartChargingAdvisor({
  hours = [],
  priceArea = 'DK1',
  kmPerKwh = 6.0,
  onToggleChart,
  isChartOpen
}) {
  if (!hours || hours.length === 0) return null;

  const currentHourObj = hours.find((h) => h.isCurrent) || hours[0];
  const currentPrice = currentHourObj?.consumerPriceHome || 1.35;

  // Bedste sammenhængende 4-timers ladevindue
  const WINDOW_SIZE = 4;
  let bestWindowStartIdx = 0;
  let lowestWindowAvg = Infinity;

  for (let i = 0; i <= hours.length - WINDOW_SIZE; i++) {
    let sum = 0;
    for (let j = 0; j < WINDOW_SIZE; j++) {
      sum += hours[i + j].consumerPriceHome;
    }
    const avg = sum / WINDOW_SIZE;
    if (avg < lowestWindowAvg) {
      lowestWindowAvg = avg;
      bestWindowStartIdx = i;
    }
  }

  const startHourObj = hours[bestWindowStartIdx];
  const endHourObj = hours[bestWindowStartIdx + WINDOW_SIZE] || hours[hours.length - 1];
  const windowStart = startHourObj?.hour || '01:00';
  const windowEnd = endHourObj?.hour || '05:00';
  const avgCheapestPrice = Number(lowestWindowAvg.toFixed(2));

  const sortedByPrice = [...hours].sort((a, b) => a.consumerPriceHome - b.consumerPriceHome);
  const absoluteLowest = sortedByPrice[0];
  const maxPriceObj = sortedByPrice[sortedByPrice.length - 1];
  const peakPrice = maxPriceObj?.consumerPriceHome || 2.45;

  const costCheap50kWh = avgCheapestPrice * 50;
  const costPeak50kWh = peakPrice * 50;
  const savingPerCharge = costPeak50kWh - costCheap50kWh;

  const validKmPerKwh = Math.max(1, kmPerKwh);
  const cheapPerKm = avgCheapestPrice / validKmPerKwh;
  const peakPerKm = peakPrice / validKmPerKwh;

  const isCurrentlyInWindow =
    currentHourObj?.hourNumber >= startHourObj?.hourNumber &&
    currentHourObj?.hourNumber < startHourObj?.hourNumber + WINDOW_SIZE;
  const isCurrentlyLowest = currentHourObj?.hourNumber === absoluteLowest?.hourNumber;
  const isCurrentlyPeak = currentHourObj?.hourNumber >= 17 && currentHourObj?.hourNumber <= 21;

  let statusBadge = {
    title: 'Moderat elpris lige nu',
    desc: `Billigst at lade mellem kl. ${windowStart} – ${windowEnd}.`,
    color: 'var(--text-main)',
    bg: 'var(--bg-inset)',
    border: 'var(--border-subtle)',
    icon: Clock
  };

  if (isCurrentlyInWindow || isCurrentlyLowest) {
    statusBadge = {
      title: 'Perfekt tidspunkt at lade nu!',
      desc: 'Elprisen er i det billigste interval lige nu.',
      color: 'var(--ev-text)',
      bg: 'var(--ev-bg-soft)',
      border: 'var(--ev-border)',
      icon: CheckCircle2
    };
  } else if (isCurrentlyPeak) {
    statusBadge = {
      title: 'Dyr spidstime (kl. 17–21)',
      desc: `Vent helst med at lade til kl. ${windowStart} – ${windowEnd}.`,
      color: 'var(--petrol-text)',
      bg: 'var(--petrol-bg-soft)',
      border: 'var(--petrol-border)',
      icon: AlertTriangle
    };
  }

  const StatusIcon = statusBadge.icon;
  const regionLabel = priceArea === 'DK2' ? 'Østdanmark' : 'Vestdanmark';

  return (
    <div className="card-ev" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: 'var(--ev-bg-soft)',
              border: '1px solid var(--ev-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--ev-text)'
            }}
          >
            <Moon size={17} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '0.98rem', fontWeight: '800', color: 'var(--text-main)' }}>
                Hvornår er det billigst at lade?
              </h3>
              <span className="badge-ev">Live {priceArea}</span>
            </div>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Optimeret til smart-ladning i {regionLabel}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleChart}
          style={{
            background: isChartOpen ? 'var(--ev-bg-soft)' : 'var(--bg-inset)',
            border: `1px solid ${isChartOpen ? 'var(--ev-border)' : 'var(--border-strong)'}`,
            color: isChartOpen ? 'var(--ev-text)' : 'var(--text-main)',
            borderRadius: '9px',
            padding: '7px 12px',
            fontSize: '0.76rem',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <BarChart2 size={14} />
          <span>{isChartOpen ? 'Skjul døgnkurve' : 'Se døgnkurve (24t)'}</span>
        </button>
      </div>

      {/* Bedste vindue + lige nu status */}
      <div className="duel-grid" style={{ gap: '10px' }}>
        <div
          style={{
            background: 'var(--ev-bg-soft)',
            border: '1px solid var(--ev-border)',
            borderRadius: '12px',
            padding: '12px 14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--ev-text)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
              Billigste ladevindue
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: '900', color: 'var(--text-main)', marginTop: '2px' }}>
              Kl. {windowStart} – {windowEnd}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--ev-text)', fontWeight: '700', marginTop: '2px' }}>
              Gns. {formatPricePerKwh(avgCheapestPrice)}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Spar pr. 50 kWh:</div>
            <div style={{ fontSize: '1.15rem', fontWeight: '900', color: 'var(--ev-text)' }}>
              ~{Math.round(savingPerCharge)} kr.
            </div>
          </div>
        </div>

        <div
          style={{
            background: statusBadge.bg,
            border: `1px solid ${statusBadge.border}`,
            borderRadius: '12px',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <StatusIcon size={20} color={statusBadge.color} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: '800', color: statusBadge.color }}>
              {statusBadge.title} ({formatPricePerKwh(currentPrice)})
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              {statusBadge.desc}
            </div>
          </div>
        </div>
      </div>

      {/* Hurtig sammenligning: Nat vs. Spidslast */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div
          style={{
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '10px 12px'
          }}
        >
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            Opladning i billigste vindue (50 kWh):
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '3px' }}>
            <span style={{ fontSize: '1rem', fontWeight: '900', color: 'var(--ev-text)' }}>
              {formatCurrency(costCheap50kWh)}
            </span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600' }}>
              {formatPricePerKm(cheapPerKm)}
            </span>
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '10px 12px'
          }}
        >
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            Opladning i dyreste spidstime (50 kWh):
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '3px' }}>
            <span style={{ fontSize: '1rem', fontWeight: '900', color: 'var(--petrol-text)' }}>
              {formatCurrency(costPeak50kWh)}
            </span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600' }}>
              {formatPricePerKm(peakPerKm)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
