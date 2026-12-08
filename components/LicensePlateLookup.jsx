'use client';

import React, { useState } from 'react';
import {
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Car,
  ChevronDown,
  ChevronUp,
  Zap,
  Fuel
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

const SAMPLE_PLATES = [
  { label: 'Tesla Model Y', code: 'EK99123', type: 'ev' },
  { label: 'VW Golf TSI', code: 'AB12345', type: 'petrol' },
  { label: 'VW ID.4', code: 'EV44123', type: 'ev' },
  { label: 'Peugeot 208', code: 'PZ88123', type: 'petrol' }
];

export default function LicensePlateLookup({ onApplyCar, initialOpen = false }) {
  const [plateInput, setPlateInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [appliedMessage, setAppliedMessage] = useState('');

  const handleLookup = async (plateToSearch) => {
    const query = (plateToSearch || plateInput).trim();
    if (!query || query.length < 2) {
      setError('Indtast venligst en nummerplade (f.eks. AB12345)');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    setAppliedMessage('');

    try {
      const res = await fetch(`/api/nummerplade?plate=${encodeURIComponent(query)}`);
      const data = await res.json();

      if (res.ok && data.success && data.car) {
        setResult(data);
      } else {
        setError(data.message || 'Kunne ikke finde bil med denne nummerplade');
      }
    } catch (err) {
      setError('Der opstod en netværksfejl under opslaget');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFoundCar = () => {
    if (result && result.car) {
      onApplyCar(result.car);
      const sideLabel = result.car.type === 'ev' ? 'Elbil (Grøn)' : 'Benzinbil (Rød)';
      setAppliedMessage(`✓ ${result.car.name} (${result.car.plate}) er indsat som aktiv ${sideLabel}!`);
    }
  };

  const foundIsEv = result?.car?.type === 'ev';

  return (
    <div className="card" style={{ padding: '14px 16px' }}>
      {/* Topbar (altid synlig) */}
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          cursor: 'pointer'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-main)',
              flexShrink: 0
            }}
          >
            <Car size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-main)' }}>
                Slå bil op på nummerplade
              </h3>
              <span
                style={{
                  fontSize: '0.66rem',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  background: 'var(--bg-inset)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-muted)',
                  fontWeight: '700'
                }}
              >
                DMR
              </span>
            </div>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Placeres automatisk i Elbil (grøn) eller Benzin (rød) efter drivmiddel
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          }}
          style={{
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-strong)',
            borderRadius: '10px',
            color: 'var(--text-main)',
            padding: '7px 12px',
            fontSize: '0.76rem',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            flexShrink: 0
          }}
        >
          <span>{isOpen ? 'Skjul' : 'Slå op'}</span>
          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* Udfoldet opslagspanel */}
      {isOpen && (
        <div
          style={{
            marginTop: '14px',
            paddingTop: '14px',
            borderTop: '1px solid var(--border-subtle)',
            animation: 'fadeIn 0.18s ease-out'
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {/* Dansk Nummerplade Input */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                background: '#ffffff',
                border: '2.5px solid #1e293b',
                borderRadius: '8px',
                overflow: 'hidden',
                width: '100%',
                maxWidth: '280px',
                height: '46px'
              }}
            >
              <div
                style={{
                  background: '#003399',
                  width: '38px',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <span style={{ fontSize: '0.7rem', color: '#ffcc00', lineHeight: 1 }}>★</span>
                <span style={{ fontSize: '0.62rem', fontWeight: '900', color: '#ffffff', letterSpacing: '0.04em' }}>DK</span>
              </div>

              <input
                type="text"
                placeholder="AB 12 345"
                maxLength={9}
                value={plateInput}
                onChange={(e) => {
                  setPlateInput(e.target.value.toUpperCase());
                  setError('');
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
                style={{
                  flex: 1,
                  height: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#0f172a',
                  fontFamily: 'monospace, sans-serif',
                  fontSize: '1.25rem',
                  fontWeight: '900',
                  letterSpacing: '0.14em',
                  textAlign: 'center',
                  textTransform: 'uppercase'
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => handleLookup()}
              disabled={loading}
              style={{
                background: 'var(--bg-inset)',
                border: '1px solid var(--border-strong)',
                borderRadius: '10px',
                padding: '12px 18px',
                color: 'var(--text-main)',
                fontSize: '0.84rem',
                fontWeight: '800',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
                cursor: 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? <Loader2 size={16} className="spinner" /> : <Search size={16} />}
              <span>{loading ? 'Søger...' : 'Hent bildata'}</span>
            </button>
          </div>

          {/* Eksempler tydeligt farvekodet i Grøn / Rød */}
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
            {SAMPLE_PLATES.map((sample) => {
              const isEv = sample.type === 'ev';
              return (
                <button
                  key={sample.code}
                  type="button"
                  onClick={() => {
                    setPlateInput(sample.code);
                    handleLookup(sample.code);
                  }}
                  style={{
                    background: isEv ? 'var(--ev-bg-soft)' : 'var(--petrol-bg-soft)',
                    border: `1px solid ${isEv ? 'var(--ev-border)' : 'var(--petrol-border)'}`,
                    borderRadius: '999px',
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    fontWeight: '700',
                    color: isEv ? 'var(--ev-text)' : 'var(--petrol-text)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {isEv ? <Zap size={11} /> : <Fuel size={11} />}
                  <span>{sample.label} ({sample.code})</span>
                </button>
              );
            })}
          </div>

          {/* Fejlbesked */}
          {error && (
            <div
              style={{
                marginTop: '12px',
                background: 'var(--petrol-bg-soft)',
                border: '1px solid var(--petrol-border)',
                borderRadius: '10px',
                padding: '9px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--petrol-text)',
                fontSize: '0.8rem',
                fontWeight: '600'
              }}
            >
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Fundet bil */}
          {result && result.car && (
            <div
              style={{
                marginTop: '14px',
                background: foundIsEv ? 'var(--ev-bg-soft)' : 'var(--petrol-bg-soft)',
                border: `1px solid ${foundIsEv ? 'var(--ev-border)' : 'var(--petrol-border)'}`,
                borderLeft: `4px solid ${foundIsEv ? 'var(--ev-primary)' : 'var(--petrol-primary)'}`,
                borderRadius: '12px',
                padding: '14px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
                <div>
                  <span className={foundIsEv ? 'badge-ev' : 'badge-petrol'}>
                    {foundIsEv ? <Zap size={10} /> : <Fuel size={10} />}
                    <span>{foundIsEv ? 'Elbil fundet' : result.car.isHybrid ? 'Hybrid (Benzin)' : 'Benzinbil fundet'}</span>
                  </span>
                  <h4 style={{ fontSize: '1.02rem', fontWeight: '800', color: 'var(--text-main)', marginTop: '6px' }}>
                    {result.car.name}
                  </h4>
                  <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Nummerplade: {result.car.plate} · Årgang: {result.car.year}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '6px 10px', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.64rem', color: 'var(--text-dim)' }}>Forbrug</div>
                    <div style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--text-main)' }}>
                      {foundIsEv ? `${result.car.kmPerKwh} km/kWh` : `${result.car.kmPerLitre} km/l`}
                    </div>
                  </div>
                  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '6px 10px', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.64rem', color: 'var(--text-dim)' }}>Ejerafgift</div>
                    <div style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--text-main)' }}>
                      {result.car.halfYearTax} kr./h.år
                    </div>
                  </div>
                  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '6px 10px', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.64rem', color: 'var(--text-dim)' }}>Pris</div>
                    <div style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--text-main)' }}>
                      {formatCurrency(result.car.price)}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSelectFoundCar}
                style={{
                  width: '100%',
                  background: foundIsEv ? 'var(--ev-gradient)' : 'var(--petrol-gradient)',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  color: '#ffffff',
                  fontSize: '0.86rem',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                  cursor: 'pointer'
                }}
              >
                <CheckCircle2 size={16} />
                <span>Brug {result.car.name} som aktiv {foundIsEv ? 'elbil' : 'benzinbil'}</span>
              </button>

              {appliedMessage && (
                <div
                  style={{
                    marginTop: '10px',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    background: 'var(--bg-card)',
                    border: `1px solid ${foundIsEv ? 'var(--ev-border)' : 'var(--petrol-border)'}`,
                    color: foundIsEv ? 'var(--ev-text)' : 'var(--petrol-text)',
                    fontSize: '0.78rem',
                    fontWeight: '700'
                  }}
                >
                  {appliedMessage}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
