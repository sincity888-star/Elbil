'use client';

import React, { useState } from 'react';
import { Clock, ArrowDownRight } from 'lucide-react';
import { formatPricePerKwh, formatNumber } from '../utils/formatters';

export default function HourlyPriceChart({ hours = [], onSelectHourPrice, priceArea = 'DK1' }) {
  const [selectedHour, setSelectedHour] = useState(null);

  if (!hours || hours.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '22px' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Indlæser timepriser for {priceArea}...
        </p>
      </div>
    );
  }

  const maxPrice = Math.max(...hours.map((h) => h.consumerPriceHome), 2.0);
  const minPrice = Math.min(...hours.map((h) => h.consumerPriceHome));
  const currentHourRecord = hours.find((h) => h.isCurrent) || hours[0];
  const activeDetail = selectedHour || currentHourRecord;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={16} color="var(--ev-primary)" />
            <h4 style={{ fontSize: '0.94rem', fontWeight: '800', color: 'var(--text-main)' }}>
              Døgnets timepriser ({priceArea === 'DK2' ? 'DK2 Øst' : 'DK1 Vest'})
            </h4>
          </div>
          <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Grønne søjler er de billigste timer · Tryk på en søjle for at vælge den
          </p>
        </div>

        <div
          style={{
            background: 'var(--ev-bg-soft)',
            border: '1px solid var(--ev-border)',
            borderRadius: '8px',
            padding: '4px 9px',
            fontSize: '0.74rem',
            fontWeight: '800',
            color: 'var(--ev-text)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <ArrowDownRight size={13} />
          <span>Laveste: {formatPricePerKwh(minPrice)}</span>
        </div>
      </div>

      {/* Søjlediagram (24 timer) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '4px',
          height: '115px',
          paddingTop: '14px',
          borderBottom: '1px solid var(--border-subtle)'
        }}
      >
        {hours.map((item, idx) => {
          const heightPercent = Math.max(15, Math.min(100, (item.consumerPriceHome / maxPrice) * 100));
          const isCheap = item.isLowest;
          const isCurrent = item.isCurrent;
          const isSelected = selectedHour?.hour === item.hour;

          let barBackground = 'var(--border-strong)';
          if (isCheap) barBackground = 'var(--ev-gradient)';
          if (isCurrent && !isCheap) barBackground = 'var(--text-muted)';
          if (isSelected) barBackground = 'var(--ev-primary)';

          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedHour(item)}
              title={`Kl. ${item.hour}: ${formatPricePerKwh(item.consumerPriceHome)}`}
              style={{
                flex: 1,
                height: `${heightPercent}%`,
                background: barBackground,
                border: isSelected ? '2px solid var(--text-main)' : 'none',
                borderRadius: '4px 4px 0 0',
                cursor: 'pointer',
                position: 'relative',
                transition: 'opacity 0.15s ease, transform 0.15s ease'
              }}
            >
              {isCurrent && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-9px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: 'var(--ev-primary)'
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tidsakse */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-dim)', fontWeight: '600' }}>
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>

      {/* Detaljeboks */}
      <div
        style={{
          background: 'var(--bg-inset)',
          border: `1px solid ${selectedHour ? 'var(--ev-border)' : 'var(--border-subtle)'}`,
          borderRadius: '10px',
          padding: '10px 12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap'
        }}
      >
        <div>
          <div style={{ fontWeight: '800', fontSize: '0.84rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span>Kl. {activeDetail ? activeDetail.hour : 'Lige nu'}</span>
            {activeDetail?.isCurrent && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>(Lige nu)</span>}
            {activeDetail?.tariffLabel && (
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: '700' }}>
                · {activeDetail.tariffLabel} ({formatNumber(activeDetail.n1TariffInclVat ?? 0, 2)} kr. N1)
              </span>
            )}
            {activeDetail?.isLowest && <span className="badge-ev">Billigst</span>}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem', marginTop: '2px' }}>
            Rå spot: <b style={{ color: 'var(--text-main)' }}>{formatPricePerKwh(activeDetail?.spotPriceKwh ?? 0)}</b> · I stikkontakt:{' '}
            <b style={{ color: 'var(--ev-text)' }}>{formatPricePerKwh(activeDetail?.consumerPriceHome ?? 0)}</b>
          </div>
        </div>

        {onSelectHourPrice && (
          <button
            type="button"
            onClick={() => onSelectHourPrice(activeDetail?.spotPriceKwh ?? 0, activeDetail?.hourNumber)}
            style={{
              background: selectedHour ? 'var(--ev-gradient)' : 'var(--bg-card)',
              border: selectedHour ? 'none' : '1px solid var(--border-strong)',
              color: selectedHour ? '#ffffff' : 'var(--text-main)',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '0.74rem',
              fontWeight: '700',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {selectedHour ? 'Brug denne times pris' : 'Brug aktuel time'}
          </button>
        )}
      </div>
    </div>
  );
}
