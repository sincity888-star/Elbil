'use client';

import React from 'react';
import { Navigation } from 'lucide-react';
import { formatKm } from '../utils/formatters';

const PRESET_KM_CHIPS = [10000, 15000, 20000, 25000, 35000];

export default function DrivingInputs({ annualKm, onChangeKm }) {
  const progressPercent = ((annualKm - 5000) / (60000 - 5000)) * 100;
  const monthlyKm = Math.round(annualKm / 12);

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              flexShrink: 0
            }}
          >
            <Navigation size={16} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-main)' }}>
              Dit kørselsbehov
            </h3>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Svarer til ca. {formatKm(monthlyKm)} pr. måned
            </p>
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '6px 12px',
            fontSize: '1.05rem',
            fontWeight: '800',
            color: 'var(--text-main)',
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap'
          }}
        >
          {formatKm(annualKm)} / år
        </div>
      </div>

      <input
        type="range"
        min="5000"
        max="60000"
        step="1000"
        value={annualKm}
        onChange={(e) => onChangeKm(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, var(--text-muted) 0%, var(--text-muted) ${progressPercent}%, var(--border-subtle) ${progressPercent}%, var(--border-subtle) 100%)`
        }}
      />

      <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
        {PRESET_KM_CHIPS.map((km) => {
          const isActive = annualKm === km;
          return (
            <button
              key={km}
              type="button"
              onClick={() => onChangeKm(km)}
              style={{
                flex: 1,
                padding: '7px 4px',
                borderRadius: '8px',
                border: `1px solid ${isActive ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                background: isActive ? 'var(--bg-card-hover)' : 'var(--bg-inset)',
                color: isActive ? 'var(--text-main)' : 'var(--text-muted)',
                fontSize: '0.76rem',
                fontWeight: isActive ? '800' : '600',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {km / 1000}.000 km
            </button>
          );
        })}
      </div>
    </div>
  );
}
