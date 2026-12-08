'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { formatCurrency, formatNumber } from '../utils/formatters';
import {
  Zap,
  Fuel,
  Search,
  Sliders,
  ChevronDown,
  ChevronUp,
  Check,
  RotateCcw
} from 'lucide-react';
import LicensePlateLookup from './LicensePlateLookup';

const CATEGORIES = ['Alle', 'SUV', 'Hatchback', 'Sedan', 'Stationcar'];

function CarColumn({
  side, // 'ev' | 'petrol'
  cars = [],
  activeCar,
  isCustom,
  onSelectPreset,
  onUpdateField,
  onResetToPreset,
  isHiddenOnMobile
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Alle');
  const [showCustomEditor, setShowCustomEditor] = useState(isCustom);

  useEffect(() => {
    if (isCustom && activeCar?.id?.startsWith('plate_')) {
      setShowCustomEditor(true);
    }
  }, [isCustom, activeCar?.id]);

  const isEv = side === 'ev';
  const accentText = isEv ? 'var(--ev-text)' : 'var(--petrol-text)';
  const accentPrimary = isEv ? 'var(--ev-primary)' : 'var(--petrol-primary)';
  const accentSoft = isEv ? 'var(--ev-bg-soft)' : 'var(--petrol-bg-soft)';
  const accentBorder = isEv ? 'var(--ev-border)' : 'var(--petrol-border)';

  const filteredCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cars.filter((car) => {
      const matchesCat =
        selectedCategory === 'Alle' ||
        (car.category || '').toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        car.name.toLowerCase().includes(q) ||
        (car.brand || '').toLowerCase().includes(q) ||
        (car.subtitle || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [cars, searchQuery, selectedCategory]);

  const consumptionValue = isEv ? activeCar.kmPerKwh : activeCar.kmPerLitre;
  const consumptionUnit = isEv ? 'km/kWh' : 'km/l';

  return (
    <div className={`${isEv ? 'card-ev' : 'card-petrol'} ${isHiddenOnMobile ? 'mobile-hidden' : ''}`}>
      {/* 1. AKTIV BIL HEADER */}
      <div
        style={{
          background: accentSoft,
          border: `1px solid ${accentBorder}`,
          borderRadius: 'var(--radius-md)',
          padding: '12px 14px',
          marginBottom: '14px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '8px' }}>
          <span className={isEv ? 'badge-ev' : 'badge-petrol'}>
            {isEv ? <Zap size={10} /> : <Fuel size={10} />}
            <span>{isEv ? 'Aktiv Elbil' : 'Aktiv Benzinbil'}</span>
          </span>
          {isCustom && (
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: '700',
                color: accentText,
                background: 'var(--bg-card)',
                border: `1px solid ${accentBorder}`,
                padding: '2px 7px',
                borderRadius: '999px'
              }}
            >
              {activeCar.badge || 'Tilpasset'}
            </span>
          )}
        </div>

        <div style={{ fontSize: '1.05rem', fontWeight: '900', color: 'var(--text-main)', marginBottom: '4px' }}>
          {activeCar.name}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: '600' }}>
          <span>Pris: <b style={{ color: 'var(--text-main)' }}>{formatCurrency(activeCar.price)}</b></span>
          <span>•</span>
          <span>Forbrug: <b style={{ color: accentText }}>{formatNumber(consumptionValue, 1)} {consumptionUnit}</b></span>
          <span>•</span>
          <span>Afgift: <b style={{ color: 'var(--text-main)' }}>{activeCar.halfYearTax} kr./h.år</b></span>
        </div>
      </div>

      {/* 2. SØG & FILTER I BILKATALOG */}
      <div style={{ marginBottom: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ position: 'relative' }}>
          <Search
            size={15}
            color="var(--text-dim)"
            style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="text"
            className="field-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEv ? `Søg blandt ${cars.length} elbiler...` : `Søg blandt ${cars.length} benzinbiler...`}
            style={{ paddingLeft: '34px' }}
          />
        </div>

        <div className="no-scrollbar" style={{ display: 'flex', gap: '5px', overflowX: 'auto', paddingBottom: '2px' }}>
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  border: `1px solid ${isActive ? accentPrimary : 'var(--border-subtle)'}`,
                  background: isActive ? accentSoft : 'var(--bg-inset)',
                  color: isActive ? accentText : 'var(--text-muted)',
                  fontSize: '0.72rem',
                  fontWeight: isActive ? '800' : '600',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. LISTE OVER BILMODELLER */}
      <div
        style={{
          maxHeight: '260px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          paddingRight: '2px',
          marginBottom: '14px'
        }}
      >
        {filteredCars.length === 0 ? (
          <div style={{ padding: '18px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-inset)', borderRadius: '10px' }}>
            Ingen biler matchede "{searchQuery}"
          </div>
        ) : (
          filteredCars.map((car) => {
            const isSelected = !isCustom && activeCar.id === car.id;
            return (
              <button
                key={car.id}
                type="button"
                onClick={() => onSelectPreset(car)}
                style={{
                  textAlign: 'left',
                  width: '100%',
                  background: isSelected ? accentSoft : 'var(--bg-inset)',
                  border: `1px solid ${isSelected ? accentPrimary : 'var(--border-subtle)'}`,
                  borderRadius: '10px',
                  padding: '9px 11px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  transition: 'all 0.14s ease'
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: '800',
                        color: 'var(--text-main)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {car.name}
                    </span>
                    {isSelected && <Check size={14} color={accentPrimary} style={{ flexShrink: 0 }} />}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {formatCurrency(car.price)} · {isEv ? `${car.kmPerKwh} km/kWh` : `${car.kmPerLitre} km/l`} · {car.halfYearTax} kr./h.år
                  </div>
                </div>

                {car.badge && (
                  <span
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: '700',
                      padding: '2px 7px',
                      borderRadius: '6px',
                      background: isSelected ? accentPrimary : 'var(--bg-card)',
                      color: isSelected ? '#ffffff' : 'var(--text-muted)',
                      border: isSelected ? 'none' : '1px solid var(--border-subtle)',
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}
                  >
                    {car.badge}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* 4. TILPAS SPECIFIKATIONER (FOLD-UD) */}
      <div
        style={{
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: '12px'
        }}
      >
        <button
          type="button"
          onClick={() => setShowCustomEditor((prev) => !prev)}
          style={{
            width: '100%',
            background: showCustomEditor ? accentSoft : 'var(--bg-inset)',
            border: `1px solid ${showCustomEditor ? accentBorder : 'var(--border-subtle)'}`,
            borderRadius: '10px',
            padding: '9px 12px',
            color: showCustomEditor ? accentText : 'var(--text-main)',
            fontSize: '0.8rem',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
            <Sliders size={14} />
            <span>Tilpas pris, forbrug &amp; faste udgifter</span>
          </span>
          {showCustomEditor ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>

        {showCustomEditor && (
          <div
            style={{
              marginTop: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              animation: 'fadeIn 0.16s ease-out'
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', display: 'block', marginBottom: '4px' }}>
                  Modelnavn
                </label>
                <input
                  type="text"
                  className="field-input"
                  value={activeCar.name}
                  onChange={(e) => onUpdateField('name', e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', display: 'block', marginBottom: '4px' }}>
                  Købspris (kr.)
                </label>
                <input
                  type="number"
                  className="field-input"
                  value={activeCar.price}
                  onChange={(e) => onUpdateField('price', Number(e.target.value) || 0)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', display: 'block', marginBottom: '4px' }}>
                  Forbrug ({consumptionUnit})
                </label>
                <input
                  type="number"
                  step="0.1"
                  className="field-input"
                  value={consumptionValue}
                  onChange={(e) => onUpdateField(isEv ? 'kmPerKwh' : 'kmPerLitre', Number(e.target.value) || 0)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', display: 'block', marginBottom: '4px' }}>
                  Ejerafgift (kr./halvår)
                </label>
                <input
                  type="number"
                  className="field-input"
                  value={activeCar.halfYearTax}
                  onChange={(e) => onUpdateField('halfYearTax', Number(e.target.value) || 0)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', display: 'block', marginBottom: '4px' }}>
                  Forsikring (kr./år)
                </label>
                <input
                  type="number"
                  className="field-input"
                  value={activeCar.insuranceYear}
                  onChange={(e) => onUpdateField('insuranceYear', Number(e.target.value) || 0)}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', display: 'block', marginBottom: '4px' }}>
                  Service &amp; vedligehold (kr./år)
                </label>
                <input
                  type="number"
                  className="field-input"
                  value={activeCar.annualService}
                  onChange={(e) => onUpdateField('annualService', Number(e.target.value) || 0)}
                />
              </div>
            </div>

            {isCustom && (
              <button
                type="button"
                onClick={onResetToPreset}
                style={{
                  alignSelf: 'flex-end',
                  background: 'transparent',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '5px 10px',
                  fontSize: '0.72rem',
                  fontWeight: '700',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <RotateCcw size={12} />
                <span>Brug standardbil fra katalog</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ModelSelector({
  evCars = [],
  petrolCars = [],
  currentEv,
  currentPetrol,
  selectedEv,
  selectedPetrol,
  isCustomEv,
  isCustomPetrol,
  activeTab,
  onTabChange,
  onSelectEv,
  onSelectPetrol,
  onEditEvField,
  onEditPetrolField,
  onApplyCarFromPlate
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Top: Nummerpladeopslag (sammenklappelig) */}
      <LicensePlateLookup onApplyCar={onApplyCarFromPlate} initialOpen={false} />

      {/* Mobil-skifter: Grøn Elbil vs. Rød Benzinbil */}
      <div className="segmented-control mobile-only">
        <button
          type="button"
          className={`segmented-btn ${activeTab === 'ev' ? 'active-ev' : ''}`}
          onClick={() => onTabChange('ev')}
        >
          <Zap size={15} />
          <span>Elbil ({currentEv.name})</span>
        </button>
        <button
          type="button"
          className={`segmented-btn ${activeTab === 'petrol' ? 'active-petrol' : ''}`}
          onClick={() => onTabChange('petrol')}
        >
          <Fuel size={15} />
          <span>Benzin ({currentPetrol.name})</span>
        </button>
      </div>

      {/* Side-om-side på Desktop: Venstre = Elbil (Grøn), Højre = Benzinbil (Rød) */}
      <div className="duel-grid">
        <CarColumn
          side="ev"
          cars={evCars}
          activeCar={currentEv}
          isCustom={isCustomEv}
          onSelectPreset={onSelectEv}
          onUpdateField={onEditEvField}
          onResetToPreset={() => onSelectEv(selectedEv)}
          isHiddenOnMobile={activeTab !== 'ev'}
        />

        <CarColumn
          side="petrol"
          cars={petrolCars}
          activeCar={currentPetrol}
          isCustom={isCustomPetrol}
          onSelectPreset={onSelectPetrol}
          onUpdateField={onEditPetrolField}
          onResetToPreset={() => onSelectPetrol(selectedPetrol)}
          isHiddenOnMobile={activeTab !== 'petrol'}
        />
      </div>
    </div>
  );
}
