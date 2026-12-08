'use client';

import React from 'react';
import { Zap, Fuel, Sun, Moon } from 'lucide-react';
import { formatNumber } from '../utils/formatters';

export default function Header({
  dk1Price,
  spotInklMoms,
  isLiveLoading,
  priceArea = 'DK1',
  theme = 'dark',
  onToggleTheme,
  onOpenPricesTab
}) {
  const shownPrice = spotInklMoms !== undefined && spotInklMoms !== null ? spotInklMoms : dk1Price;
  const displayPrice =
    shownPrice !== undefined && shownPrice !== null ? formatNumber(Number(shownPrice), 2) : '0,00';

  return (
    <header
      style={{
        padding: '16px 0 12px 0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px'
      }}
    >
      {/* Logo & Titel */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid var(--border-subtle)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
            flexShrink: 0
          }}
        >
          <div
            style={{
              width: '24px',
              height: '38px',
              background: 'var(--ev-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}
          >
            <Zap size={14} strokeWidth={2.5} />
          </div>
          <div
            style={{
              width: '24px',
              height: '38px',
              background: 'var(--petrol-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}
          >
            <Fuel size={14} strokeWidth={2.5} />
          </div>
        </div>

        <div style={{ minWidth: 0 }}>
          <h1
            style={{
              fontSize: '1.2rem',
              fontWeight: '800',
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.02em',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              lineHeight: 1.15
            }}
          >
            <span style={{ color: 'var(--ev-text)' }}>Elbil</span>
            <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem', fontWeight: '700' }}>vs.</span>
            <span style={{ color: 'var(--petrol-text)' }}>Benzin</span>
          </h1>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Sincitys TCO &amp; Forbrugsberegner
          </p>
        </div>
      </div>

      {/* Højre side: Live Spot & Tema */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          type="button"
          onClick={onOpenPricesTab}
          title="Ren elpris inkl. moms (uden afgifter/tariffer). Klik for at se fuld stikkontaktpris."
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'var(--ev-bg-soft)',
            border: '1px solid var(--ev-border)',
            padding: '6px 10px',
            borderRadius: '999px',
            cursor: 'pointer',
            color: 'var(--text-main)'
          }}
        >
          <span className="live-pulse" />
          <span style={{ fontSize: '0.72rem', fontWeight: '800', color: 'var(--ev-text)' }}>
            {priceArea}
          </span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>•</span>
          <span style={{ fontSize: '0.74rem', fontWeight: '700', color: 'var(--text-main)' }}>
            {isLiveLoading ? '...' : `${displayPrice} kr.`}
          </span>
        </button>

        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Skift til mørkt tema' : 'Skift til lyst tema'}
            aria-label="Skift tema"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '999px',
              padding: '6px 11px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              color: 'var(--text-main)',
              fontSize: '0.74rem',
              fontWeight: '700'
            }}
          >
            {theme === 'light' ? (
              <>
                <Moon size={14} color="var(--text-muted)" />
                <span>Mørk</span>
              </>
            ) : (
              <>
                <Sun size={14} color="#fbbf24" />
                <span>Lys</span>
              </>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
