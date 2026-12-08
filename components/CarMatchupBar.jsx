'use client';

import React from 'react';
import { Zap, Fuel, ChevronRight } from 'lucide-react';
import { formatCurrency, formatNumber } from '../utils/formatters';

export default function CarMatchupBar({
  evCar,
  petrolCar,
  kmPerKwh,
  kmPerLitre,
  calculations,
  onSelectCarSide
}) {
  const { ev, petrol } = calculations;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        gap: '8px',
        alignItems: 'stretch',
        marginBottom: '12px'
      }}
    >
      {/* VENSTRE: ELBIL (GRØN) */}
      <button
        type="button"
        onClick={() => onSelectCarSide('ev')}
        style={{
          textAlign: 'left',
          background: 'var(--ev-bg-soft)',
          border: '1px solid var(--ev-border)',
          borderLeft: '4px solid var(--ev-primary)',
          borderRadius: 'var(--radius-md)',
          padding: '10px 12px',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '4px',
          minWidth: 0,
          transition: 'transform 0.15s ease, border-color 0.15s ease'
        }}
        title="Klik for at vælge eller tilpasse elbil"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
          <span className="badge-ev">
            <Zap size={10} />
            <span>Elbil</span>
          </span>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: '700',
              color: 'var(--ev-text)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '2px'
            }}
          >
            <span>Skift</span>
            <ChevronRight size={11} />
          </span>
        </div>

        <div
          style={{
            fontSize: '0.88rem',
            fontWeight: '800',
            color: 'var(--text-main)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {evCar.name}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '4px'
          }}
        >
          <span style={{ fontSize: '0.86rem', fontWeight: '900', color: 'var(--ev-text)' }}>
            {formatCurrency(ev.totalMonthly)}
            <span style={{ fontSize: '0.68rem', fontWeight: '600', color: 'var(--text-muted)' }}> /md</span>
          </span>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            {formatNumber(kmPerKwh, 1)} km/kWh
          </span>
        </div>
      </button>

      {/* MIDT: VS */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-strong)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.68rem',
            fontWeight: '900',
            color: 'var(--text-muted)',
            letterSpacing: '0.04em',
            boxShadow: 'var(--card-shadow)'
          }}
        >
          VS
        </div>
      </div>

      {/* HØJRE: BENZINBIL (RØD) */}
      <button
        type="button"
        onClick={() => onSelectCarSide('petrol')}
        style={{
          textAlign: 'left',
          background: 'var(--petrol-bg-soft)',
          border: '1px solid var(--petrol-border)',
          borderRight: '4px solid var(--petrol-primary)',
          borderRadius: 'var(--radius-md)',
          padding: '10px 12px',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '4px',
          minWidth: 0,
          transition: 'transform 0.15s ease, border-color 0.15s ease'
        }}
        title="Klik for at vælge eller tilpasse benzinbil"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
          <span className="badge-petrol">
            <Fuel size={10} />
            <span>Benzin</span>
          </span>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: '700',
              color: 'var(--petrol-text)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '2px'
            }}
          >
            <span>Skift</span>
            <ChevronRight size={11} />
          </span>
        </div>

        <div
          style={{
            fontSize: '0.88rem',
            fontWeight: '800',
            color: 'var(--text-main)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {petrolCar.name}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '4px'
          }}
        >
          <span style={{ fontSize: '0.86rem', fontWeight: '900', color: 'var(--petrol-text)' }}>
            {formatCurrency(petrol.totalMonthly)}
            <span style={{ fontSize: '0.68rem', fontWeight: '600', color: 'var(--text-muted)' }}> /md</span>
          </span>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            {formatNumber(kmPerLitre, 1)} km/l
          </span>
        </div>
      </button>
    </div>
  );
}
