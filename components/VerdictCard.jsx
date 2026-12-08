'use client';

import React from 'react';
import { formatCurrency, formatPricePerKm } from '../utils/formatters';
import { TrendingUp, Zap, Fuel, Trophy, CheckCircle2 } from 'lucide-react';

export default function VerdictCard({
  calculations,
  evName,
  petrolName,
  onOpenBreakeven
}) {
  const { ev, petrol, savings } = calculations;
  const isEvCheaper = savings.annualTotal > 0;
  const isPetrolCheaper = savings.annualTotal < 0;
  const isEqual = savings.annualTotal === 0;

  const winnerBorder = isEvCheaper
    ? 'var(--ev-border)'
    : isPetrolCheaper
    ? 'var(--petrol-border)'
    : 'var(--border-subtle)';
  const winnerTint = isEvCheaper
    ? 'var(--ev-bg-soft)'
    : isPetrolCheaper
    ? 'var(--petrol-bg-soft)'
    : 'var(--bg-inset)';
  const winnerTextColor = isEvCheaper
    ? 'var(--ev-text)'
    : isPetrolCheaper
    ? 'var(--petrol-text)'
    : 'var(--text-main)';

  const absAnnual = Math.abs(savings.annualTotal);
  const absMonthly = Math.abs(savings.monthlyTotal);
  const absFiveYear = absAnnual * 5;

  const getBreakevenLabel = () => {
    if (savings.initialPriceDiff <= 0 && savings.annualTotal >= 0) {
      return 'Elbilen er billigere i indkøb og drift – gevinst fra dag 1';
    }
    if (savings.breakevenYears === Infinity || savings.annualTotal <= 0) {
      return 'Elbilens merpris tjenes ikke hjem med nuværende forbrug';
    }
    if (savings.breakevenYears !== null) {
      return `Merpris tjent hjem efter ${savings.breakevenYears} år (${savings.breakevenKm?.toLocaleString('da-DK')} km)`;
    }
    return 'Se Breakeven Analyse';
  };

  return (
    <div
      className="card"
      style={{
        border: `1px solid ${winnerBorder}`,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Top Vinder Banner */}
      <div
        style={{
          background: winnerTint,
          border: `1px solid ${winnerBorder}`,
          borderRadius: 'var(--radius-md)',
          padding: '14px 16px',
          marginBottom: '14px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.74rem',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: winnerTextColor,
              marginBottom: '4px'
            }}
          >
            <Trophy size={14} />
            <span>
              {isEvCheaper
                ? 'Elbilen er billigst i totaløkonomi'
                : isPetrolCheaper
                ? 'Benzinbilen er billigst i totaløkonomi'
                : 'Helt lige totaløkonomi'}
            </span>
          </div>

          <div
            style={{
              fontSize: '2.15rem',
              fontWeight: '900',
              fontFamily: 'var(--font-display)',
              color: 'var(--text-main)',
              letterSpacing: '-0.03em',
              lineHeight: 1.08
            }}
          >
            {isEqual ? '0 kr.' : formatCurrency(absAnnual)}
            <span style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-muted)', marginLeft: '6px' }}>
              sparet / år
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <div
            style={{
              background: 'var(--bg-card)',
              border: `1px solid ${winnerBorder}`,
              borderRadius: '10px',
              padding: '8px 12px',
              textAlign: 'right'
            }}
          >
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: '600' }}>
              Pr. måned
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: '900', color: winnerTextColor }}>
              {formatCurrency(absMonthly)}
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-card)',
              border: `1px solid ${winnerBorder}`,
              borderRadius: '10px',
              padding: '8px 12px',
              textAlign: 'right'
            }}
          >
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: '600' }}>
              Over 5 år
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: '900', color: winnerTextColor }}>
              {formatCurrency(absFiveYear)}
            </div>
          </div>
        </div>
      </div>

      {/* Side-om-side Duel: Elbil (Grøn) vs. Benzinbil (Rød) */}
      <div className="duel-grid" style={{ gap: '12px' }}>
        {/* ELBIL (VENSTRE / GRØN) */}
        <div
          style={{
            background: 'var(--ev-bg-soft)',
            border: '1px solid var(--ev-border)',
            borderLeft: '4px solid var(--ev-primary)',
            borderRadius: 'var(--radius-md)',
            padding: '14px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '6px' }}>
            <span className="badge-ev">
              <Zap size={11} />
              <span>Elbil</span>
            </span>
            {isEvCheaper && (
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: '800',
                  color: 'var(--ev-text)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px'
                }}
              >
                <CheckCircle2 size={12} />
                Billigst
              </span>
            )}
          </div>

          <div
            style={{
              fontSize: '0.92rem',
              fontWeight: '800',
              color: 'var(--text-main)',
              marginBottom: '6px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {evName}
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
            <div>
              <span style={{ fontSize: '1.45rem', fontWeight: '900', color: 'var(--ev-text)' }}>
                {formatCurrency(ev.totalMonthly)}
              </span>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginLeft: '4px' }}>
                / md. i alt
              </span>
            </div>
            <span style={{ fontSize: '0.76rem', fontWeight: '700', color: 'var(--text-muted)' }}>
              {formatPricePerKm(ev.costPerKm)}
            </span>
          </div>

          <div
            style={{
              marginTop: '8px',
              paddingTop: '8px',
              borderTop: '1px solid var(--ev-border)',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.74rem',
              color: 'var(--text-muted)'
            }}
          >
            <span>Kun strøm: <b style={{ color: 'var(--ev-text)' }}>{formatCurrency(ev.fuelCostMonthly)}/md.</b></span>
            <span>{formatPricePerKm(ev.fuelCostPerKm)}</span>
          </div>
        </div>

        {/* BENZINBIL (HØJRE / RØD) */}
        <div
          style={{
            background: 'var(--petrol-bg-soft)',
            border: '1px solid var(--petrol-border)',
            borderLeft: '4px solid var(--petrol-primary)',
            borderRadius: 'var(--radius-md)',
            padding: '14px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '6px' }}>
            <span className="badge-petrol">
              <Fuel size={11} />
              <span>Benzin</span>
            </span>
            {isPetrolCheaper && (
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: '800',
                  color: 'var(--petrol-text)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px'
                }}
              >
                <CheckCircle2 size={12} />
                Billigst
              </span>
            )}
          </div>

          <div
            style={{
              fontSize: '0.92rem',
              fontWeight: '800',
              color: 'var(--text-main)',
              marginBottom: '6px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {petrolName}
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
            <div>
              <span style={{ fontSize: '1.45rem', fontWeight: '900', color: 'var(--petrol-text)' }}>
                {formatCurrency(petrol.totalMonthly)}
              </span>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginLeft: '4px' }}>
                / md. i alt
              </span>
            </div>
            <span style={{ fontSize: '0.76rem', fontWeight: '700', color: 'var(--text-muted)' }}>
              {formatPricePerKm(petrol.costPerKm)}
            </span>
          </div>

          <div
            style={{
              marginTop: '8px',
              paddingTop: '8px',
              borderTop: '1px solid var(--petrol-border)',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.74rem',
              color: 'var(--text-muted)'
            }}
          >
            <span>Kun benzin: <b style={{ color: 'var(--petrol-text)' }}>{formatCurrency(petrol.fuelCostMonthly)}/md.</b></span>
            <span>{formatPricePerKm(petrol.fuelCostPerKm)}</span>
          </div>
        </div>
      </div>

      {/* Breakeven knap */}
      {savings.breakevenYears !== null && (
        <button
          type="button"
          onClick={onOpenBreakeven}
          style={{
            width: '100%',
            marginTop: '12px',
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '10px 14px',
            color: 'var(--text-main)',
            fontSize: '0.82rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer'
          }}
        >
          <TrendingUp size={15} color={isPetrolCheaper ? 'var(--petrol-text)' : 'var(--ev-text)'} />
          <span>{getBreakevenLabel()}</span>
        </button>
      )}
    </div>
  );
}
