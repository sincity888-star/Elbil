'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  Navigation,
  MapPin,
  ArrowRightLeft,
  Clock,
  Zap,
  Fuel,
  Leaf,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  BatteryCharging,
  Sliders,
  Map as MapIcon,
  Trophy
} from 'lucide-react';
import { formatCurrency, formatKm, formatPricePerKm, formatPricePerKwh, formatPricePerLitre } from '../utils/formatters';

const RouteMap = dynamic(() => import('./RouteMap'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: '320px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-inset)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '14px',
        color: 'var(--text-muted)',
        fontSize: '0.84rem'
      }}
    >
      Indlæser OpenStreetMap kort...
    </div>
  )
});

const PRESET_ROUTES = [
  { label: 'København ⇄ Aarhus', from: 'København', to: 'Aarhus' },
  { label: 'Odense ⇄ København', from: 'Odense', to: 'København' },
  { label: 'Aalborg ⇄ Aarhus', from: 'Aalborg', to: 'Aarhus' },
  { label: 'Esbjerg ⇄ Odense', from: 'Esbjerg', to: 'Odense' },
  { label: 'Roskilde ⇄ København', from: 'Roskilde', to: 'København' }
];

export default function TripCostCalculator({
  currentEv,
  currentPetrol,
  kmPerKwh,
  kmPerLitre,
  petrolPrice,
  homeElectricityPrice
}) {
  const [fromInput, setFromInput] = useState('København');
  const [toInput, setToInput] = useState('Aarhus');
  const [isRoundTrip, setIsRoundTrip] = useState(false);

  const [distanceKm, setDistanceKm] = useState(303.6);
  const [durationText, setDurationText] = useState('3 t 26 min');
  const [durationMinutes, setDurationMinutes] = useState(206);
  const [coordinates, setCoordinates] = useState([]);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [routeError, setRouteError] = useState(null);

  const [isManualKm, setIsManualKm] = useState(false);
  const [manualKm, setManualKm] = useState(304);

  const [chargingMode, setChargingMode] = useState('mixed');
  const [fastChargePrice] = useState(3.50);
  const [showMap, setShowMap] = useState(true);

  const [fromSuggestions, setFromSuggestions] = useState([]);
  const [toSuggestions, setToSuggestions] = useState([]);
  const fromTimeoutRef = useRef(null);
  const toTimeoutRef = useRef(null);

  useEffect(() => {
    fetchRoute('København', 'Aarhus');
  }, []);

  async function fetchRoute(fromLoc, toLoc) {
    if (!fromLoc || !toLoc) return;
    setIsLoadingRoute(true);
    setRouteError(null);

    try {
      const res = await fetch(
        `/api/route?from=${encodeURIComponent(fromLoc)}&to=${encodeURIComponent(toLoc)}`
      );
      const data = await res.json();

      if (data.success) {
        setDistanceKm(data.distanceKm);
        setDurationText(data.formattedDuration);
        setDurationMinutes(data.durationMinutes);
        setCoordinates(data.coordinates || []);
        setManualKm(data.distanceKm);
        setIsManualKm(false);
      } else {
        setRouteError(data.message || 'Kunne ikke finde ruten.');
      }
    } catch (e) {
      setRouteError('Der opstod en fejl ved hentning af ruten.');
    } finally {
      setIsLoadingRoute(false);
    }
  }

  const handleSearchSuggestions = (val, type) => {
    if (type === 'from') {
      setFromInput(val);
      if (fromTimeoutRef.current) clearTimeout(fromTimeoutRef.current);
      if (val.length < 2) {
        setFromSuggestions([]);
        return;
      }
      fromTimeoutRef.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/route?action=autocomplete&q=${encodeURIComponent(val)}`);
          const data = await res.json();
          if (data.results) setFromSuggestions(data.results);
        } catch (e) {
          // ignore
        }
      }, 250);
    } else {
      setToInput(val);
      if (toTimeoutRef.current) clearTimeout(toTimeoutRef.current);
      if (val.length < 2) {
        setToSuggestions([]);
        return;
      }
      toTimeoutRef.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/route?action=autocomplete&q=${encodeURIComponent(val)}`);
          const data = await res.json();
          if (data.results) setToSuggestions(data.results);
        } catch (e) {
          // ignore
        }
      }, 250);
    }
  };

  const handleSelectSuggestion = (item, type) => {
    if (type === 'from') {
      setFromInput(item.name);
      setFromSuggestions([]);
      fetchRoute(item.name, toInput);
    } else {
      setToInput(item.name);
      setToSuggestions([]);
      fetchRoute(fromInput, item.name);
    }
  };

  const handleSwapLocations = () => {
    const temp = fromInput;
    setFromInput(toInput);
    setToInput(temp);
    fetchRoute(toInput, temp);
  };

  const handleSelectPreset = (preset) => {
    setFromInput(preset.from);
    setToInput(preset.to);
    fetchRoute(preset.from, preset.to);
  };

  const baseKm = isManualKm ? manualKm : distanceKm;
  const effectiveKm = isRoundTrip ? baseKm * 2 : baseKm;

  const effectiveTripKwhPrice =
    chargingMode === 'home'
      ? homeElectricityPrice
      : chargingMode === 'fast'
      ? fastChargePrice
      : homeElectricityPrice * 0.4 + fastChargePrice * 0.6;

  // 1. Elbil
  const evKwhNeeded = effectiveKm / Math.max(0.5, kmPerKwh || 5.8);
  const evTripCost = evKwhNeeded * effectiveTripKwhPrice;
  const evCostPerKm = effectiveKm > 0 ? evTripCost / effectiveKm : 0;

  // 2. Benzinbil
  const petrolLitersNeeded = effectiveKm / Math.max(1, kmPerLitre || 16.5);
  const petrolTripCost = petrolLitersNeeded * (petrolPrice || 14.29);
  const petrolCostPerKm = effectiveKm > 0 ? petrolTripCost / effectiveKm : 0;

  // 3. Forskel
  const tripDiff = petrolTripCost - evTripCost; // > 0 => elbil billigst
  const isEvCheaperTrip = tripDiff >= 0;
  const absSavings = Math.abs(tripDiff);
  const savingsPercent =
    isEvCheaperTrip && petrolTripCost > 0
      ? Math.round((absSavings / petrolTripCost) * 100)
      : !isEvCheaperTrip && evTripCost > 0
      ? Math.round((absSavings / evTripCost) * 100)
      : 0;

  // 4. CO2
  const petrolCo2Kg = petrolLitersNeeded * 2.35;
  const evCo2Kg = evKwhNeeded * 0.08;
  const co2SavedKg = Math.max(0, petrolCo2Kg - evCo2Kg);

  // 5. Ladestop
  const estimatedHighwayRange = 360;
  let chargeStops = 0;
  let chargeStopText = '';
  if (effectiveKm <= estimatedHighwayRange) {
    chargeStops = 0;
    chargeStopText = 'Klares på 1 fuld opladning uden ladestop';
  } else if (effectiveKm <= estimatedHighwayRange * 1.75) {
    chargeStops = 1;
    chargeStopText = '1 hurtigt ladestop undervejs (ca. 18–22 min)';
  } else {
    chargeStops = Math.ceil((effectiveKm - estimatedHighwayRange) / 250);
    chargeStopText = `${chargeStops} ladestop undervejs (ca. ${chargeStops * 20} min samlet)`;
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-main)'
            }}
          >
            <Navigation size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.08rem', fontWeight: '800', color: 'var(--text-main)' }}>
              Rute- &amp; Turberegner
            </h2>
            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Sammenlign turprisen i <b style={{ color: 'var(--ev-text)' }}>{currentEv.name}</b> mod{' '}
              <b style={{ color: 'var(--petrol-text)' }}>{currentPetrol.name}</b>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowMap((prev) => !prev)}
          style={{
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-strong)',
            borderRadius: '9px',
            padding: '7px 12px',
            color: 'var(--text-main)',
            fontSize: '0.76rem',
            fontWeight: '700',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          <MapIcon size={14} />
          <span>{showMap ? 'Skjul kort' : 'Vis kort'}</span>
          {showMap ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* Populære ruter */}
      <div className="no-scrollbar" style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
        {PRESET_ROUTES.map((p, idx) => {
          const isSelected = fromInput === p.from && toInput === p.to;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectPreset(p)}
              style={{
                background: isSelected ? 'var(--bg-card-hover)' : 'var(--bg-inset)',
                border: `1px solid ${isSelected ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                borderRadius: '999px',
                padding: '6px 12px',
                fontSize: '0.74rem',
                fontWeight: isSelected ? '800' : '600',
                color: isSelected ? 'var(--text-main)' : 'var(--text-muted)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Fra / Til inputs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          gap: '10px',
          alignItems: 'end'
        }}
      >
        <div style={{ position: 'relative' }}>
          <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
            <MapPin size={12} color="var(--ev-primary)" />
            <span>Fra (Start)</span>
          </label>
          <input
            type="text"
            className="field-input"
            value={fromInput}
            onChange={(e) => handleSearchSuggestions(e.target.value, 'from')}
            placeholder="F.eks. København"
          />
          {fromSuggestions.length > 0 && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'var(--modal-bg)',
                border: '1px solid var(--border-strong)',
                borderRadius: '10px',
                zIndex: 1000,
                marginTop: '4px',
                boxShadow: 'var(--card-shadow)',
                maxHeight: '180px',
                overflowY: 'auto'
              }}
            >
              {fromSuggestions.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelectSuggestion(item, 'from')}
                  style={{
                    padding: '8px 12px',
                    fontSize: '0.8rem',
                    color: 'var(--text-main)',
                    borderBottom: '1px solid var(--border-subtle)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontWeight: '700' }}>{item.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.detail}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleSwapLocations}
          title="Byt om på start og slut"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-strong)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-main)',
            cursor: 'pointer'
          }}
        >
          <ArrowRightLeft size={15} />
        </button>

        <div style={{ position: 'relative' }}>
          <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
            <MapPin size={12} color="var(--petrol-primary)" />
            <span>Til (Mål)</span>
          </label>
          <input
            type="text"
            className="field-input"
            value={toInput}
            onChange={(e) => handleSearchSuggestions(e.target.value, 'to')}
            placeholder="F.eks. Aarhus"
          />
          {toSuggestions.length > 0 && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'var(--modal-bg)',
                border: '1px solid var(--border-strong)',
                borderRadius: '10px',
                zIndex: 1000,
                marginTop: '4px',
                boxShadow: 'var(--card-shadow)',
                maxHeight: '180px',
                overflowY: 'auto'
              }}
            >
              {toSuggestions.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelectSuggestion(item, 'to')}
                  style={{
                    padding: '8px 12px',
                    fontSize: '0.8rem',
                    color: 'var(--text-main)',
                    borderBottom: '1px solid var(--border-subtle)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontWeight: '700' }}>{item.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.detail}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tur/Retur + Afstand + Manuel slider */}
      <div
        style={{
          background: 'var(--bg-inset)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setIsRoundTrip(false)}
              style={{
                background: !isRoundTrip ? 'var(--bg-card)' : 'transparent',
                border: `1px solid ${!isRoundTrip ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                color: !isRoundTrip ? 'var(--text-main)' : 'var(--text-muted)',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '0.76rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Enkelt tur
            </button>
            <button
              type="button"
              onClick={() => setIsRoundTrip(true)}
              style={{
                background: isRoundTrip ? 'var(--bg-card)' : 'transparent',
                border: `1px solid ${isRoundTrip ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                color: isRoundTrip ? 'var(--text-main)' : 'var(--text-muted)',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '0.76rem',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <RotateCcw size={13} />
              <span>Tur / Retur (2×)</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block' }}>Afstand</span>
              <span style={{ fontSize: '1.05rem', fontWeight: '900', color: 'var(--text-main)' }}>
                {isLoadingRoute ? '...' : formatKm(effectiveKm)}
              </span>
            </div>
            <div style={{ height: '24px', width: '1px', background: 'var(--border-subtle)' }} />
            <div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block' }}>Køretid</span>
              <span style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={13} color="var(--text-muted)" />
                {isRoundTrip
                  ? `${Math.floor((distanceKm * 2) / 85)} t ${Math.round((((distanceKm * 2) / 85) % 1) * 60)} min`
                  : durationText}
              </span>
            </div>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Sliders size={12} />
              <span>Justér distance manuelt</span>
            </span>
            <b style={{ color: 'var(--text-main)' }}>{Math.round(baseKm)} km enkelt</b>
          </div>
          <input
            type="range"
            min="10"
            max="1000"
            step="5"
            value={baseKm}
            onChange={(e) => {
              setIsManualKm(true);
              setManualKm(Number(e.target.value));
            }}
          />
        </div>
      </div>

      {/* Ladescenarie */}
      <div
        style={{
          background: 'var(--bg-inset)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '12px'
        }}
      >
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
          Elbilens ladestrategi på turen
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
          {[
            { id: 'home', title: 'Hjemmeladning', sub: formatPricePerKwh(homeElectricityPrice) },
            { id: 'mixed', title: 'Blandet kørsel', sub: '40% hjemme / 60% lyn' },
            { id: 'fast', title: 'Lynlader på ruten', sub: formatPricePerKwh(fastChargePrice) }
          ].map((opt) => {
            const active = chargingMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChargingMode(opt.id)}
                style={{
                  background: active ? 'var(--ev-bg-soft)' : 'var(--bg-card)',
                  border: `1px solid ${active ? 'var(--ev-primary)' : 'var(--border-subtle)'}`,
                  borderRadius: '10px',
                  padding: '8px 10px',
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: '800', color: active ? 'var(--ev-text)' : 'var(--text-main)' }}>
                  {opt.title}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {opt.sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Resultat-banner */}
      <div
        style={{
          background: isEvCheaperTrip ? 'var(--ev-bg-soft)' : 'var(--petrol-bg-soft)',
          border: `1px solid ${isEvCheaperTrip ? 'var(--ev-border)' : 'var(--petrol-border)'}`,
          borderRadius: '14px',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: isEvCheaperTrip ? 'var(--ev-text)' : 'var(--petrol-text)',
              fontSize: '0.74rem',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            <Trophy size={14} />
            <span>{isEvCheaperTrip ? 'Elbilen er billigst på turen' : 'Benzinbilen er billigst på turen'}</span>
          </div>
          <div style={{ fontSize: '1.7rem', fontWeight: '900', color: 'var(--text-main)', marginTop: '2px' }}>
            {formatCurrency(absSavings)} sparet
          </div>
          <div style={{ fontSize: '0.78rem', fontWeight: '700', color: isEvCheaperTrip ? 'var(--ev-text)' : 'var(--petrol-text)' }}>
            {savingsPercent}% lavere brændstofudgift på denne rute
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--ev-border)',
            borderRadius: '10px',
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '9px'
          }}
        >
          <Leaf size={20} color="var(--ev-primary)" />
          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>CO₂-besparelse med elbil</div>
            <div style={{ fontSize: '1rem', fontWeight: '900', color: 'var(--ev-text)' }}>
              -{co2SavedKg.toFixed(1)} kg CO₂
            </div>
          </div>
        </div>
      </div>

      {/* Side-om-side tursammenligning: Elbil (Grøn) vs Benzin (Rød) */}
      <div className="duel-grid" style={{ gap: '12px' }}>
        {/* ELBIL (GRØN) */}
        <div
          style={{
            background: 'var(--ev-bg-soft)',
            border: '1px solid var(--ev-border)',
            borderLeft: '4px solid var(--ev-primary)',
            borderRadius: '14px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span className="badge-ev">
              <Zap size={10} />
              <span>Elbil</span>
            </span>
            <span style={{ fontSize: '0.74rem', fontWeight: '700', color: 'var(--text-muted)' }}>
              {formatPricePerKm(evCostPerKm)}
            </span>
          </div>

          <div style={{ fontWeight: '800', fontSize: '0.94rem', color: 'var(--text-main)' }}>
            {currentEv.name}
          </div>

          <div style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--ev-text)' }}>
            {formatCurrency(evTripCost)}
          </div>

          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <div>Strømforbrug: <b style={{ color: 'var(--text-main)' }}>{evKwhNeeded.toFixed(1)} kWh</b> ({kmPerKwh} km/kWh)</div>
            <div>Gns. ladepris: <b style={{ color: 'var(--text-main)' }}>{formatPricePerKwh(effectiveTripKwhPrice)}</b></div>
          </div>

          <div
            style={{
              marginTop: '4px',
              paddingTop: '8px',
              borderTop: '1px solid var(--ev-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.74rem',
              fontWeight: '700',
              color: 'var(--ev-text)'
            }}
          >
            {chargeStops === 0 ? <CheckCircle2 size={14} /> : <BatteryCharging size={14} />}
            <span>{chargeStopText}</span>
          </div>
        </div>

        {/* BENZINBIL (RØD) */}
        <div
          style={{
            background: 'var(--petrol-bg-soft)',
            border: '1px solid var(--petrol-border)',
            borderLeft: '4px solid var(--petrol-primary)',
            borderRadius: '14px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span className="badge-petrol">
              <Fuel size={10} />
              <span>Benzin</span>
            </span>
            <span style={{ fontSize: '0.74rem', fontWeight: '700', color: 'var(--text-muted)' }}>
              {formatPricePerKm(petrolCostPerKm)}
            </span>
          </div>

          <div style={{ fontWeight: '800', fontSize: '0.94rem', color: 'var(--text-main)' }}>
            {currentPetrol.name}
          </div>

          <div style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--petrol-text)' }}>
            {formatCurrency(petrolTripCost)}
          </div>

          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <div>Benzinforbrug: <b style={{ color: 'var(--text-main)' }}>{petrolLitersNeeded.toFixed(1)} liter</b> ({kmPerLitre} km/l)</div>
            <div>Pumpepris: <b style={{ color: 'var(--text-main)' }}>{formatPricePerLitre(petrolPrice)}</b></div>
          </div>

          <div
            style={{
              marginTop: '4px',
              paddingTop: '8px',
              borderTop: '1px solid var(--petrol-border)',
              fontSize: '0.74rem',
              fontWeight: '700',
              color: isEvCheaperTrip ? 'var(--petrol-text)' : 'var(--ev-text)'
            }}
          >
            {isEvCheaperTrip
              ? `Merudgift i benzin på turen: +${formatCurrency(absSavings)}`
              : `Besparelse med benzin på turen: ${formatCurrency(absSavings)}`}
          </div>
        </div>
      </div>

      {/* Kort */}
      {showMap && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '6px',
              fontSize: '0.74rem',
              color: 'var(--text-muted)'
            }}
          >
            <span>Rute via OpenStreetMap:</span>
            <span>{fromInput} ➔ {toInput} ({formatKm(distanceKm)})</span>
          </div>

          <RouteMap
            coordinates={coordinates}
            fromLabel={fromInput}
            toLabel={toInput}
            distanceKm={distanceKm}
            durationMinutes={durationMinutes}
            height="360px"
          />
        </div>
      )}

      {routeError && (
        <div
          style={{
            background: 'var(--petrol-bg-soft)',
            border: '1px solid var(--petrol-border)',
            borderRadius: '10px',
            padding: '10px 14px',
            color: 'var(--petrol-text)',
            fontSize: '0.8rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <AlertCircle size={15} />
          <span>{routeError}</span>
        </div>
      )}
    </div>
  );
}
