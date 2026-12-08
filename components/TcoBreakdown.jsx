'use client';

import React, { useState } from 'react';
import { formatCurrency, formatPricePerKm } from '../utils/formatters';
import { Layers, Zap, Fuel } from 'lucide-react';

export default function TcoBreakdown({ calculations, evName, petrolName }) {
  const [period, setPeriod] = useState('monthly'); // 'monthly' | 'annual'
  const { ev, petrol } = calculations;

  const divisor = period === 'monthly' ? 12 : 1;
  const periodLabel = period === 'monthly' ? '/ md.' : '/ år';

  const costItems = [
    {
      title: 'Brændstof / Strøm',
      evAmount: Math.round(ev.fuelCostAnnual / divisor),
      petrolAmount: Math.round(petrol.fuelCostAnnual / divisor),
      note: 'Energiforbrug ved dit valgte km-tal'
    },
    {
      title: 'Grøn ejerafgift',
      evAmount: Math.round(ev.taxAnnual / divisor),
      petrolAmount: Math.round(petrol.taxAnnual / divisor),
      note: 'Halvårlig ejerafgift omregnet'
    },
    {
      title: 'Service & vedligehold',
      evAmount: Math.round(ev.serviceAnnual / divisor),
      petrolAmount: Math.round(petrol.serviceAnnual / divisor),
      note: 'Elbiler har færre sliddele (ingen olie/tandrem)'
    },
    {
      title: 'Forsikring',
      evAmount: Math.round(ev.insuranceAnnual / divisor),
      petrolAmount: Math.round(petrol.insuranceAnnual / divisor),
      note: 'Estimeret årlig kaskoforsikring'
    },
    {
      title: 'Estimeret værditab',
      evAmount: Math.round(ev.depreciationAnnual / divisor),
      petrolAmount: Math.round(petrol.depreciationAnnual / divisor),
      note: 'Gennemsnit over 5 års ejerskab'
    }
  ];

  const totalEv = period === 'monthly' ? ev.totalMonthly : ev.totalAnnual;
  const totalPetrol = period === 'monthly' ? petrol.totalMonthly : petrol.totalAnnual;
  const totalDiff = totalPetrol - totalEv;

  return (
    <div className="card">
      {/* Header med Måned/År toggle */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '16px'
        }}
      >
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
              color: 'var(--text-muted)'
            }}
          >
            <Layers size={16} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.98rem', fontWeight: '800', color: 'var(--text-main)' }}>
              Komplet TCO-regnskab (Elbil vs. Benzin)
            </h3>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Alle udgifter samlet side om side {periodLabel}
            </p>
          </div>
        </div>

        {/* Månedlig vs Årlig Toggle */}
        <div className="segmented-control" style={{ width: 'auto', minWidth: '185px' }}>
          <button
            type="button"
            onClick={() => setPeriod('monthly')}
            style={{
              flex: 1,
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.76rem',
              fontWeight: '700',
              cursor: 'pointer',
              background: period === 'monthly' ? 'var(--bg-card)' : 'transparent',
              color: period === 'monthly' ? 'var(--text-main)' : 'var(--text-muted)',
              boxShadow: period === 'monthly' ? '0 2px 6px rgba(0,0,0,0.12)' : 'none'
            }}
          >
            Pr. måned
          </button>
          <button
            type="button"
            onClick={() => setPeriod('annual')}
            style={{
              flex: 1,
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.76rem',
              fontWeight: '700',
              cursor: 'pointer',
              background: period === 'annual' ? 'var(--bg-card)' : 'transparent',
              color: period === 'annual' ? 'var(--text-main)' : 'var(--text-muted)',
              boxShadow: period === 'annual' ? '0 2px 6px rgba(0,0,0,0.12)' : 'none'
            }}
          >
            Pr. år
          </button>
        </div>
      </div>

      {/* Kolonne-overskrifter */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(115px, 1.4fr) 1fr 1fr 0.9fr',
          gap: '8px',
          padding: '8px 10px',
          background: 'var(--bg-inset)',
          borderRadius: '10px',
          border: '1px solid var(--border-subtle)',
          marginBottom: '10px',
          fontSize: '0.74rem',
          fontWeight: '800'
        }}
      >
        <span style={{ color: 'var(--text-muted)' }}>Udgiftspost</span>
        <span style={{ color: 'var(--ev-text)', textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', overflow: 'hidden' }}>
          <Zap size={12} style={{ flexShrink: 0 }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{evName}</span>
        </span>
        <span style={{ color: 'var(--petrol-text)', textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', overflow: 'hidden' }}>
          <Fuel size={12} style={{ flexShrink: 0 }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{petrolName}</span>
        </span>
        <span style={{ color: 'var(--text-muted)', textAlign: 'right' }}>Forskel</span>
      </div>

      {/* Rækker */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {costItems.map((item, idx) => {
          const maxVal = Math.max(item.evAmount, item.petrolAmount, 1);
          const evPercent = Math.max(4, (item.evAmount / maxVal) * 100);
          const petrolPercent = Math.max(4, (item.petrolAmount / maxVal) * 100);
          const rowDiff = item.petrolAmount - item.evAmount; // > 0 betyder elbil er billigst

          return (
            <div
              key={idx}
              style={{
                padding: '10px',
                borderRadius: '10px',
                background: 'var(--bg-inset)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(115px, 1.4fr) 1fr 1fr 0.9fr',
                  gap: '8px',
                  alignItems: 'center',
                  marginBottom: '8px'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: '700', color: 'var(--text-main)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
                    {item.note}
                  </div>
                </div>

                <div style={{ textAlign: 'right', fontSize: '0.88rem', fontWeight: '800', color: 'var(--ev-text)' }}>
                  {formatCurrency(item.evAmount)}
                </div>

                <div style={{ textAlign: 'right', fontSize: '0.88rem', fontWeight: '800', color: 'var(--petrol-text)' }}>
                  {formatCurrency(item.petrolAmount)}
                </div>

                <div
                  style={{
                    textAlign: 'right',
                    fontSize: '0.78rem',
                    fontWeight: '800',
                    color: rowDiff > 0 ? 'var(--ev-text)' : rowDiff < 0 ? 'var(--petrol-text)' : 'var(--text-muted)'
                  }}
                >
                  {rowDiff === 0
                    ? '0 kr.'
                    : rowDiff > 0
                    ? `-${formatCurrency(rowDiff)}`
                    : `+${formatCurrency(Math.abs(rowDiff))}`}
                </div>
              </div>

              {/* Visuelle sammenligningsbjælker: Grøn (El) over Rød (Benzin) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.64rem', fontWeight: '700', color: 'var(--ev-text)', width: '38px' }}>El</span>
                  <div style={{ flex: 1, height: '6px', background: 'var(--bg-card)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${evPercent}%`, background: 'var(--ev-gradient)', borderRadius: '999px' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.64rem', fontWeight: '700', color: 'var(--petrol-text)', width: '38px' }}>Benzin</span>
                  <div style={{ flex: 1, height: '6px', background: 'var(--bg-card)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${petrolPercent}%`, background: 'var(--petrol-gradient)', borderRadius: '999px' }} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Samlet Total & Pris pr. km */}
      <div
        style={{
          marginTop: '14px',
          paddingTop: '14px',
          borderTop: '2px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(115px, 1.4fr) 1fr 1fr 0.9fr',
            gap: '8px',
            alignItems: 'center',
            padding: '0 10px'
          }}
        >
          <span style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Samlet total {periodLabel}
          </span>
          <span style={{ textAlign: 'right', fontSize: '1rem', fontWeight: '900', color: 'var(--ev-text)' }}>
            {formatCurrency(totalEv)}
          </span>
          <span style={{ textAlign: 'right', fontSize: '1rem', fontWeight: '900', color: 'var(--petrol-text)' }}>
            {formatCurrency(totalPetrol)}
          </span>
          <span
            style={{
              textAlign: 'right',
              fontSize: '0.86rem',
              fontWeight: '900',
              color: totalDiff >= 0 ? 'var(--ev-text)' : 'var(--petrol-text)'
            }}
          >
            {totalDiff >= 0 ? `-${formatCurrency(totalDiff)}` : `+${formatCurrency(Math.abs(totalDiff))}`}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(115px, 1.4fr) 1fr 1fr 0.9fr',
            gap: '8px',
            alignItems: 'center',
            padding: '8px 10px',
            background: 'var(--bg-inset)',
            borderRadius: '10px',
            fontSize: '0.8rem'
          }}
        >
          <span style={{ fontWeight: '700', color: 'var(--text-muted)' }}>
            Pris pr. kørt km (inkl. alt)
          </span>
          <span style={{ textAlign: 'right', fontWeight: '800', color: 'var(--ev-text)' }}>
            {formatPricePerKm(ev.costPerKm)}
          </span>
          <span style={{ textAlign: 'right', fontWeight: '800', color: 'var(--petrol-text)' }}>
            {formatPricePerKm(petrol.costPerKm)}
          </span>
          <span style={{ textAlign: 'right', fontWeight: '700', color: 'var(--text-muted)' }}>
            {formatPricePerKm(Math.abs(petrol.costPerKm - ev.costPerKm))}
          </span>
        </div>
      </div>
    </div>
  );
}
