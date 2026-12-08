'use client';

import React from 'react';
import { X, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatCurrency, formatKm } from '../utils/formatters';

export default function BreakevenModal({ isOpen, onClose, calculations, evName, petrolName }) {
  if (!isOpen) return null;

  const { savings } = calculations;
  const isEvCheaperPurchase = savings.initialPriceDiff <= 0;
  const neverBreaksEven = savings.breakevenYears === Infinity || savings.annualTotal <= 0;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 200
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--modal-bg)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-xl)',
          padding: '22px 20px',
          width: '100%',
          maxWidth: '520px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={20} color="var(--ev-primary)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-main)' }}>
              Breakeven Analyse
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Luk modal"
            style={{
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-main)',
              cursor: 'pointer'
            }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Content */}
        {isEvCheaperPurchase && savings.annualTotal >= 0 ? (
          <div
            style={{
              background: 'var(--ev-bg-soft)',
              border: '1px solid var(--ev-border)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              display: 'flex',
              gap: '12px'
            }}
          >
            <CheckCircle2 size={24} color="var(--ev-primary)" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ fontWeight: '800', color: 'var(--ev-text)', marginBottom: '4px' }}>
                Elbilen er billigere fra Dag 1!
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.45' }}>
                {evName} har en lavere eller identisk købspris end {petrolName}, og samtidig lavere samlede omkostninger. Du sparer penge fra første kilometer.
              </p>
            </div>
          </div>
        ) : neverBreaksEven ? (
          <div
            style={{
              background: 'var(--petrol-bg-soft)',
              border: '1px solid var(--petrol-border)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              display: 'flex',
              gap: '12px'
            }}
          >
            <AlertCircle size={24} color="var(--petrol-primary)" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ fontWeight: '800', color: 'var(--petrol-text)', marginBottom: '4px' }}>
                Benzinbilen er billigst med disse tal
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.45' }}>
                Med den aktuelle prisforskel på {formatCurrency(Math.abs(savings.initialPriceDiff))} og nuværende kørsel/energipriser er {petrolName} billigere i totaløkonomi end {evName}.
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                background: 'var(--bg-inset)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Merpris i indkøb for elbilen ({evName}):
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: '800', color: 'var(--text-main)', margin: '4px 0 12px 0' }}>
                {formatCurrency(savings.initialPriceDiff)}
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Årlig TCO-besparelse med elbil:
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: '800', color: 'var(--ev-text)', margin: '4px 0 12px 0' }}>
                {formatCurrency(savings.annualTotal)} / år
              </div>

              <div
                style={{
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>Tjent hjem efter:</span>
                <span style={{ fontSize: '1.15rem', fontWeight: '900', color: 'var(--ev-text)' }}>
                  {savings.breakevenYears} år ({formatKm(savings.breakevenKm)})
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: '1.45' }}>
              Efter {savings.breakevenYears} år er hele merprisen indhentet via lavere udgifter til strøm, afgift og service.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          style={{
            width: '100%',
            marginTop: '18px',
            background: neverBreaksEven ? 'var(--petrol-gradient)' : 'var(--ev-gradient)',
            border: 'none',
            borderRadius: '12px',
            padding: '12px',
            color: '#ffffff',
            fontWeight: '800',
            fontSize: '0.92rem',
            cursor: 'pointer'
          }}
        >
          Forstået
        </button>
      </div>
    </div>
  );
}
