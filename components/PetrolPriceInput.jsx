'use client';

import React from 'react';
import { Fuel, RotateCcw, Zap } from 'lucide-react';
import { formatPricePerLitre, formatCurrency } from '../utils/formatters';

const QUICK_PETROL_PRICES = [12.99, 13.99, 14.29, 15.49, 16.99];

export default function PetrolPriceInput({
  petrolPrice,
  onChangePetrolPrice,
  defaultPetrolPrice = 14.29,
  isPetrolManual,
  onResetPetrolPrice,
  kmPerLitre = 18.5,
  kmPerKwh = 6.0,
  effectiveKwhPrice = 1.85
}) {
  const progressPercent = Math.max(0, Math.min(100, ((petrolPrice - 11.5) / (19.5 - 11.5)) * 100));

  const petrolPer100Km = (100 / Math.max(1, kmPerLitre)) * petrolPrice;
  const evPer100Km = (100 / Math.max(1, kmPerKwh)) * effectiveKwhPrice;

  return (
    <div className="card-petrol" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Header & Input */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
        <div>
          <span className="badge-petrol" style={{ marginBottom: '6px' }}>
            <Fuel size={10} />
            <span>Benzin · Pumpepris</span>
          </span>
          <h3 style={{ fontSize: '1.02rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Benzinpris (Oktan 95)
          </h3>
          <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            {isPetrolManual ? 'Manuelt indtastet literpris' : `Standard dagspris (${formatPricePerLitre(defaultPetrolPrice)})`}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isPetrolManual && (
            <button
              type="button"
              onClick={onResetPetrolPrice}
              title="Gendan standardpris"
              style={{
                background: 'var(--petrol-bg-soft)',
                border: '1px solid var(--petrol-border)',
                color: 'var(--petrol-text)',
                borderRadius: '8px',
                padding: '7px 8px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center'
              }}
            >
              <RotateCcw size={14} />
            </button>
          )}

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type="number"
              step="0.05"
              min="10.00"
              max="25.00"
              value={petrolPrice}
              onChange={(e) => onChangePetrolPrice(Number(e.target.value) || 0)}
              className="input-number-box"
              style={{ width: '96px', paddingRight: '30px', color: 'var(--petrol-text)' }}
            />
            <span
              style={{
                position: 'absolute',
                right: '10px',
                fontSize: '0.78rem',
                fontWeight: '700',
                color: 'var(--text-muted)',
                pointerEvents: 'none'
              }}
            >
              kr.
            </span>
          </div>
        </div>
      </div>

      {/* Slider & Hurtigvalg */}
      <div
        style={{
          background: 'var(--bg-inset)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '10px',
          padding: '10px 12px'
        }}
      >
        <input
          type="range"
          className="slider-petrol"
          min="11.50"
          max="19.50"
          step="0.10"
          value={Math.max(11.5, Math.min(19.5, petrolPrice))}
          onChange={(e) => onChangePetrolPrice(Number(e.target.value))}
          style={{
            background: `linear-gradient(to right, var(--petrol-primary) 0%, var(--petrol-primary) ${progressPercent}%, var(--border-subtle) ${progressPercent}%, var(--border-subtle) 100%)`
          }}
        />

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
          {QUICK_PETROL_PRICES.map((price) => {
            const active = Math.abs(petrolPrice - price) < 0.01;
            return (
              <button
                key={price}
                type="button"
                onClick={() => onChangePetrolPrice(price)}
                style={{
                  flex: '1 1 56px',
                  padding: '5px 6px',
                  borderRadius: '7px',
                  border: `1px solid ${active ? 'var(--petrol-primary)' : 'var(--border-subtle)'}`,
                  background: active ? 'var(--petrol-bg-soft)' : 'var(--bg-card)',
                  color: active ? 'var(--petrol-text)' : 'var(--text-muted)',
                  fontSize: '0.72rem',
                  fontWeight: active ? '800' : '600',
                  cursor: 'pointer'
                }}
              >
                {price.toFixed(2).replace('.', ',')} kr.
              </button>
            );
          })}
        </div>
      </div>

      {/* Hurtig sammenligning pr. 100 km */}
      <div
        style={{
          background: 'var(--bg-inset)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '10px',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <div style={{ fontSize: '0.74rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Energiudgift pr. 100 km kørsel
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div
            style={{
              background: 'var(--ev-bg-soft)',
              border: '1px solid var(--ev-border)',
              borderRadius: '8px',
              padding: '8px 10px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', fontWeight: '700', color: 'var(--ev-text)' }}>
              <Zap size={12} />
              <span>Elbil (strøm)</span>
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: '900', color: 'var(--ev-text)', marginTop: '2px' }}>
              {formatCurrency(evPer100Km)}
            </div>
          </div>

          <div
            style={{
              background: 'var(--petrol-bg-soft)',
              border: '1px solid var(--petrol-border)',
              borderRadius: '8px',
              padding: '8px 10px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', fontWeight: '700', color: 'var(--petrol-text)' }}>
              <Fuel size={12} />
              <span>Benzinbil</span>
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: '900', color: 'var(--petrol-text)', marginTop: '2px' }}>
              {formatCurrency(petrolPer100Km)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
