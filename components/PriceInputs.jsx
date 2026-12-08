'use client';

import React, { useState } from 'react';
import {
  Zap,
  RotateCcw,
  MapPin,
  Sliders,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { formatPricePerKwh, formatNumber } from '../utils/formatters';
import { N1_TARIFFS_2026 } from '../utils/tariffs';

export default function PriceInputs({
  spotPriceDk1,
  spotInklMoms,
  homePriceKwh,
  effectiveKwhPrice,
  homeSharePercent,
  onChangeHomeSharePercent,
  isLiveLoading,
  priceArea = 'DK1',
  priceMeta = {},
  activeTariff,
  tariffBandMode = 'auto',
  onChangeTariffBand,
  onChangePriceArea,
  onSpotPriceChange,
  isSpotManual,
  onResetSpotPrice,
  liveSpotPrice
}) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  const currentSpot = Math.max(0, spotPriceDk1);
  const calculatedSpotInklMoms =
    spotInklMoms !== undefined ? spotInklMoms : Number((currentSpot * 1.25).toFixed(2));

  const season = activeTariff?.season || 'winter';
  const seasonRates = N1_TARIFFS_2026[season] || N1_TARIFFS_2026.winter;
  const n1Rate = activeTariff?.n1TariffInclVat ?? seasonRates.high;
  const energinetRate = activeTariff?.energinetInclVat ?? 0.1438;
  const stateTaxRate = activeTariff?.stateTaxInclVat ?? 0.0125;

  const spotProgress = Math.max(0, Math.min(100, (spotPriceDk1 / 6.0) * 100));
  const homeShareProgress = ((homeSharePercent - 50) / 50) * 100;

  const tariffBandOptions = [
    { id: 'auto', label: 'Nu (Auto)', rate: null },
    { id: 'low', label: 'Lavlast 00–06', rate: seasonRates.low },
    { id: 'high', label: 'Højlast', rate: seasonRates.high },
    { id: 'peak', label: 'Spidslast 17–21', rate: seasonRates.peak }
  ];

  return (
    <div className="card-ev" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Top header & Stikkontaktpris */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
            <span className="badge-ev">
              <Zap size={10} />
              <span>Elbil · Strømpris</span>
            </span>

            {!isLiveLoading && (
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: '700',
                  padding: '2px 7px',
                  borderRadius: '999px',
                  background: priceMeta?.isFallback ? 'var(--petrol-bg-soft)' : 'var(--bg-inset)',
                  border: `1px solid ${priceMeta?.isFallback ? 'var(--petrol-border)' : 'var(--border-subtle)'}`,
                  color: priceMeta?.isFallback ? 'var(--petrol-text)' : 'var(--text-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                {priceMeta?.isFallback && <AlertTriangle size={10} />}
                <span>
                  {isSpotManual
                    ? 'Manuel spotpris'
                    : priceMeta?.isFallback
                    ? 'Backup-estimat'
                    : `Live${priceMeta?.interval ? ` kl. ${priceMeta.interval}` : ''}`}
                </span>
              </span>
            )}
          </div>

          <h3 style={{ fontSize: '1.02rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Elpris ({priceArea})
          </h3>
          <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Ren elpris (inkl. moms, uden afgifter):{' '}
            <b style={{ color: 'var(--text-main)' }}>
              {isLiveLoading ? 'Henter...' : formatPricePerKwh(calculatedSpotInklMoms)}
            </b>
            {!isLiveLoading && (
              <span style={{ color: 'var(--text-dim)' }}>
                {' '}(ex. moms: {formatNumber(spotPriceDk1, 2)} kr.)
              </span>
            )}
          </p>
        </div>

        <div style={{ textAlign: 'right', flexShrink: 0 }}>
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

      {/* N1 Nettarif tidsrum (Tarifmodel 3.0) */}
      {onChangeTariffBand && activeTariff && (
        <div
          style={{
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '9px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '7px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: '700', color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Clock size={13} color="var(--ev-primary)" />
              <span>N1 Nettarif ({activeTariff.seasonLabel}):</span>
            </span>
            <span style={{ fontSize: '0.74rem', fontWeight: '800', color: 'var(--ev-text)' }}>
              {activeTariff.bandLabel} · {formatNumber(n1Rate, 2)} kr./kWh
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' }}>
            {tariffBandOptions.map((opt) => {
              const active = tariffBandMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTariffBand(opt.id)}
                  style={{
                    background: active ? 'var(--ev-bg-soft)' : 'var(--bg-card)',
                    border: `1px solid ${active ? 'var(--ev-primary)' : 'var(--border-subtle)'}`,
                    borderRadius: '7px',
                    padding: '5px 4px',
                    cursor: 'pointer',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '0.68rem', fontWeight: '800', color: active ? 'var(--ev-text)' : 'var(--text-main)', lineHeight: 1.15 }}>
                    {opt.label}
                  </div>
                  <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {opt.rate !== null ? `${formatNumber(opt.rate, 2)} kr.` : activeTariff.bandLabel}
                  </div>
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
              Rå spotpris (ex. moms)
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="number"
                step="0.05"
                min="-0.50"
                max="10.00"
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
                  <span>Live ({formatNumber(liveSpotPrice ?? 0, 2)})</span>
                </button>
              )}
            </div>
          </div>

          <input
            type="range"
            className="slider-ev"
            min="0"
            max="6.00"
            step="0.05"
            value={Math.max(0, Math.min(6.0, spotPriceDk1))}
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

      {/* Fold-ud prisopdeling (alle beløb inkl. moms) */}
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
            <span>Vis prisopdeling (N1 tarif, Energinet &amp; 1 øre afgift)</span>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ color: 'var(--text-muted)' }}>
                1. Ren elpris inkl. moms ({priceArea}):
              </span>
              <b style={{ color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                {formatNumber(calculatedSpotInklMoms, 2)} kr.
              </b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ color: 'var(--text-muted)' }}>
                2. N1 nettarif ({activeTariff?.seasonLabel || 'Vinter'} · {activeTariff?.bandLabel || 'Højlast'}):
              </span>
              <b style={{ color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                {formatNumber(n1Rate, 2)} kr. ({formatNumber(n1Rate * 100, 2)} øre)
              </b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ color: 'var(--text-muted)' }}>
                3. Energinet (transmission + system, inkl. moms):
              </span>
              <b style={{ color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                {formatNumber(energinetRate, 2)} kr. ({formatNumber(energinetRate * 100, 2)} øre)
              </b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ color: 'var(--ev-text)', fontWeight: '600' }}>
                4. Statens elafgift (EU-minimum, inkl. moms):
              </span>
              <b style={{ color: 'var(--ev-text)', whiteSpace: 'nowrap' }}>
                {formatNumber(stateTaxRate, 2)} kr. ({formatNumber(stateTaxRate * 100, 2)} øre)
              </b>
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
              <span style={{ color: 'var(--text-main)' }}>Samlet pris i stikkontakten hjemme:</span>
              <span style={{ color: 'var(--ev-text)' }}>{formatPricePerKwh(homePriceKwh)}</span>
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: '2px' }}>
              Satser: N1 C-kunder 2026 (n1.dk/gaeldende-priser) + Energinet 2026 (alle inkl. 25% moms).
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
