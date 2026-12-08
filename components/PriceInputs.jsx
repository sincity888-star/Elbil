'use client';

import React, { useState } from 'react';
import { Zap, RotateCcw, MapPin, Sliders, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { formatPricePerKwh } from '../utils/formatters';

export default function PriceInputs({
  spotPriceDk1,
  homePriceKwh,
  effectiveKwhPrice,
  homeSharePercent,
  onChangeHomeSharePercent,
  isLiveLoading,
  priceArea = 'DK1',
  onChangePriceArea,
  onSpotPriceChange,
  isSpotManual,
  onResetSpotPrice,
  liveSpotPrice
}) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  const netTariff = 0.50;
  const stateTax = 0.01;
  const currentSpot = Math.max(0, spotPriceDk1);
  const baseBeforeVat = currentSpot + netTariff + stateTax;
  const vatAmount = Number((baseBeforeVat * 0.25).toFixed(2));
  const spotProgress = Math.max(0, Math.min(100, (spotPriceDk1 / 2.5) * 100));
  const homeShareProgress = ((homeSharePercent - 50) / 50) * 100;

  return (
    <div className="card-ev" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Top header & Stikkontaktpris */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
        <div>
          <span className="badge-ev" style={{ marginBottom: '6px' }}>
            <Zap size={10} />
            <span>Elbil · Strømpris</span>
          </span>
          <h3 style={{ fontSize: '1.02rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Elpris ({priceArea})
          </h3>
          <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            {isSpotManual ? 'Manuel spotpris valgt' : 'Live markedspris'} · Rå spot:{' '}
            <b style={{ color: 'var(--text-main)' }}>
              {isLiveLoading ? 'Henter...' : formatPricePerKwh(spotPriceDk1)}
            </b>
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.45rem', fontWeight: '900', color: 'var(--ev-text)', letterSpacing: '-0.02em' }}>
            {formatPricePerKwh(homePriceKwh)}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            I stikkontakten hjemme
          </div>
        </div>
      </div>

      {/* Prisområde (DK1 vs DK2) */}
      {onChangePriceArea && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '8px 10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            <MapPin size={14} color="var(--ev-primary)" />
            <span>Prisområde:</span>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[
              { id: 'DK1', label: 'DK1 (Vest)' },
              { id: 'DK2', label: 'DK2 (Øst)' }
            ].map((area) => {
              const active = priceArea === area.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => onChangePriceArea(area.id)}
                  style={{
                    background: active ? 'var(--ev-gradient)' : 'var(--bg-card)',
                    color: active ? '#ffffff' : 'var(--text-muted)',
                    border: active ? 'none' : '1px solid var(--border-subtle)',
                    borderRadius: '7px',
                    padding: '5px 11px',
                    fontSize: '0.74rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  {area.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Spotpris slider */}
      {onSpotPriceChange && (
        <div
          style={{
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '10px 12px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: '700', color: 'var(--text-main)' }}>
              Test rå spotpris
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="number"
                step="0.05"
                min="-0.50"
                max="5.00"
                value={spotPriceDk1}
                onChange={(e) => onSpotPriceChange(parseFloat(e.target.value) || 0)}
                className="field-input"
                style={{ width: '76px', padding: '4px 8px', textAlign: 'right', fontSize: '0.82rem' }}
              />
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>kr.</span>
              {isSpotManual && onResetSpotPrice && (
                <button
                  type="button"
                  onClick={onResetSpotPrice}
                  title="Nulstil til live spotpris"
                  style={{
                    background: 'var(--ev-bg-soft)',
                    border: '1px solid var(--ev-border)',
                    color: 'var(--ev-text)',
                    borderRadius: '6px',
                    padding: '4px 8px',
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <RotateCcw size={11} />
                  <span>Live ({liveSpotPrice?.toFixed(2)})</span>
                </button>
              )}
            </div>
          </div>

          <input
            type="range"
            className="slider-ev"
            min="0"
            max="2.50"
            step="0.05"
            value={Math.max(0, Math.min(2.5, spotPriceDk1))}
            onChange={(e) => onSpotPriceChange(parseFloat(e.target.value))}
            style={{
              background: `linear-gradient(to right, var(--ev-primary) 0%, var(--ev-primary) ${spotProgress}%, var(--border-subtle) ${spotProgress}%, var(--border-subtle) 100%)`
            }}
          />
        </div>
      )}

      {/* Ladefordeling: Hjemme vs. Lynlader */}
      <div
        style={{
          background: 'var(--bg-inset)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '10px',
          padding: '10px 12px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.76rem', fontWeight: '700', color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Sliders size={13} color="var(--ev-primary)" />
            <span>Ladefordeling</span>
          </span>
          <span style={{ fontSize: '0.76rem', fontWeight: '800', color: 'var(--ev-text)' }}>
            {homeSharePercent}% hjemme / {100 - homeSharePercent}% lynlader
          </span>
        </div>

        <input
          type="range"
          className="slider-ev"
          min="50"
          max="100"
          step="5"
          value={homeSharePercent}
          onChange={(e) => onChangeHomeSharePercent(Number(e.target.value))}
          style={{
            background: `linear-gradient(to right, var(--ev-primary) 0%, var(--ev-primary) ${homeShareProgress}%, var(--border-subtle) ${homeShareProgress}%, var(--border-subtle) 100%)`
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Effektiv snitpris i TCO:</span>
          <b style={{ color: 'var(--ev-text)' }}>{formatPricePerKwh(effectiveKwhPrice)}</b>
        </div>
      </div>

      {/* Fold-ud prisopdeling */}
      <div>
        <button
          type="button"
          onClick={() => setShowBreakdown((prev) => !prev)}
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px solid var(--border-subtle)',
            borderRadius: '9px',
            padding: '8px 12px',
            color: 'var(--text-muted)',
            fontSize: '0.76rem',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} color="var(--ev-primary)" />
            <span>Vis prisopdeling (tarif, 1 øre afgift &amp; moms)</span>
          </span>
          {showBreakdown ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        {showBreakdown && (
          <div
            style={{
              marginTop: '8px',
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '10px 12px',
              fontSize: '0.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '5px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>1. Rå spotpris ({priceArea}):</span>
              <b style={{ color: 'var(--text-main)' }}>{spotPriceDk1.toFixed(2)} kr.</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>2. Netselskab transport &amp; tarif:</span>
              <b style={{ color: 'var(--text-main)' }}>0,50 kr.</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ev-text)', fontWeight: '600' }}>3. Statens elafgift (EU-minimum):</span>
              <b style={{ color: 'var(--ev-text)' }}>0,01 kr.</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>4. Moms (25%):</span>
              <b style={{ color: 'var(--text-main)' }}>+{vatAmount.toFixed(2)} kr.</b>
            </div>
            <div
              style={{
                paddingTop: '6px',
                marginTop: '2px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: '800'
              }}
            >
              <span style={{ color: 'var(--text-main)' }}>Samlet pris hjemme:</span>
              <span style={{ color: 'var(--ev-text)' }}>{formatPricePerKwh(homePriceKwh)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
