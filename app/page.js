'use client';

import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import CarMatchupBar from '../components/CarMatchupBar';
import TabNav from '../components/TabNav';
import VerdictCard from '../components/VerdictCard';
import DrivingInputs from '../components/DrivingInputs';
import TcoBreakdown from '../components/TcoBreakdown';
import ModelSelector from '../components/ModelSelector';
import PriceInputs from '../components/PriceInputs';
import PetrolPriceInput from '../components/PetrolPriceInput';
import SmartChargingAdvisor from '../components/SmartChargingAdvisor';
import HourlyPriceChart from '../components/HourlyPriceChart';
import TripCostCalculator from '../components/TripCostCalculator';
import BreakevenModal from '../components/BreakevenModal';

import { PRESET_EV_CARS, PRESET_PETROL_CARS, DEFAULT_STANDARDS } from '../data/cars';
import {
  calculateEffectiveElectricityPrice,
  calculateAnnualRunningCosts
} from '../utils/calculator';
import {
  getN1TariffBreakdown,
  calculateConsumerHomePriceN1,
  getTariffBandForHour
} from '../utils/tariffs';
import { formatCurrency } from '../utils/formatters';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  // 1. Navigation
  const [activeView, setActiveView] = useState('overview'); // 'overview' | 'cars' | 'prices' | 'route'
  const [carEditorTab, setCarEditorTab] = useState('ev'); // 'ev' | 'petrol' (for mobil-visning)

  // 2. Bilvalg (Elbil vs. Benzinbil)
  const [selectedEv, setSelectedEv] = useState(PRESET_EV_CARS[0]); // Tesla Model Y RWD
  const [selectedPetrol, setSelectedPetrol] = useState(PRESET_PETROL_CARS[0]); // VW Golf 1.5 TSI
  const [isCustomEv, setIsCustomEv] = useState(false);
  const [isCustomPetrol, setIsCustomPetrol] = useState(false);
  const [customEv, setCustomEv] = useState(PRESET_EV_CARS[0]);
  const [customPetrol, setCustomPetrol] = useState(PRESET_PETROL_CARS[0]);

  // 3. Kørsel & Priser
  const [annualKm, setAnnualKm] = useState(DEFAULT_STANDARDS.annualKm);
  const [petrolPrice, setPetrolPrice] = useState(DEFAULT_STANDARDS.petrolPricePerLitre);
  const [isPetrolManual, setIsPetrolManual] = useState(false);

  const [priceArea, setPriceArea] = useState('DK1');
  const [spotPriceDk1, setSpotPriceDk1] = useState(DEFAULT_STANDARDS.defaultSpotPriceDk1Kwh);
  const [liveSpotPrice, setLiveSpotPrice] = useState(DEFAULT_STANDARDS.defaultSpotPriceDk1Kwh);
  const [isSpotManual, setIsSpotManual] = useState(false);
  const [hourlyData, setHourlyData] = useState([]);
  const [priceMeta, setPriceMeta] = useState({
    source: '',
    interval: '',
    isFallback: false,
    resolution: '',
    danishMonth: new Date().getMonth() + 1,
    danishHour: new Date().getHours()
  });
  const [tariffBandMode, setTariffBandMode] = useState('auto'); // 'auto' | 'low' | 'high' | 'peak'
  const [isLiveLoading, setIsLiveLoading] = useState(true);
  const [homeSharePercent, setHomeSharePercent] = useState(DEFAULT_STANDARDS.homeChargingPercent);
  const [showHourlyChart, setShowHourlyChart] = useState(false);
  const [showBreakevenModal, setShowBreakevenModal] = useState(false);

  // 4. Tema (Mørk / Lys)
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('sincity_theme') || 'dark';
      setTheme(saved);
      document.documentElement.setAttribute('data-theme', saved);
    } catch (e) {}
  }, []);

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('sincity_theme', nextTheme);
    } catch (e) {}
  };

  // Hent live elpris (DK1 / DK2)
  useEffect(() => {
    async function fetchLiveElpris() {
      try {
        setIsLiveLoading(true);
        const res = await fetch(`/api/elpris?area=${priceArea}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.currentPrice?.spotKwh !== undefined) {
            const liveKwh = Number(data.currentPrice.spotKwh);
            setLiveSpotPrice(liveKwh);
            if (!isSpotManual) {
              setSpotPriceDk1(liveKwh);
            }
          }
          if (data.hours) {
            setHourlyData(data.hours);
          }
          setPriceMeta({
            source: data.source || '',
            interval: data.currentPrice?.interval || data.currentPrice?.hour || '',
            isFallback: Boolean(data.isFallback),
            resolution: data.currentPrice?.resolution || '',
            danishMonth: data.danishMonth ?? new Date().getMonth() + 1,
            danishHour: data.danishHour ?? new Date().getHours()
          });
        }
      } catch (err) {
        console.warn('Kunne ikke hente live elpris, anvender standard:', err);
      } finally {
        setIsLiveLoading(false);
      }
    }
    fetchLiveElpris();
  }, [priceArea]);

  // Handlers for bilvalg
  const currentEv = isCustomEv ? customEv : selectedEv;
  const currentPetrol = isCustomPetrol ? customPetrol : selectedPetrol;

  const handleSelectEv = (car) => {
    setSelectedEv(car);
    setCustomEv(car);
    setIsCustomEv(false);
  };

  const handleSelectPetrol = (car) => {
    setSelectedPetrol(car);
    setCustomPetrol(car);
    setIsCustomPetrol(false);
  };

  const handleEditEvField = (field, value) => {
    const base = isCustomEv ? customEv : selectedEv;
    setCustomEv({
      ...base,
      id: base.id?.startsWith('plate_') ? base.id : 'custom_ev',
      badge: base.id?.startsWith('plate_') ? base.badge : 'Tilpasset',
      [field]: value
    });
    setIsCustomEv(true);
  };

  const handleEditPetrolField = (field, value) => {
    const base = isCustomPetrol ? customPetrol : selectedPetrol;
    setCustomPetrol({
      ...base,
      id: base.id?.startsWith('plate_') ? base.id : 'custom_petrol',
      badge: base.id?.startsWith('plate_') ? base.badge : 'Tilpasset',
      [field]: value
    });
    setIsCustomPetrol(true);
  };

  const handleApplyCarFromPlate = (car) => {
    if (car.type === 'ev') {
      setCarEditorTab('ev');
      setIsCustomEv(true);
      setCustomEv({
        id: `plate_${car.plate}`,
        name: car.name,
        type: 'ev',
        price: car.price,
        kmPerKwh: car.kmPerKwh || 5.8,
        halfYearTax: car.halfYearTax || 420,
        annualService: car.annualService || 2000,
        insuranceYear: car.insuranceYear || 7000,
        icon: car.icon || '⚡',
        badge: car.plate
      });
    } else {
      setCarEditorTab('petrol');
      setIsCustomPetrol(true);
      setCustomPetrol({
        id: `plate_${car.plate}`,
        name: car.name,
        type: 'petrol',
        price: car.price,
        kmPerLitre: car.kmPerLitre || 18.0,
        halfYearTax: car.halfYearTax || 680,
        annualService: car.annualService || 4200,
        insuranceYear: car.insuranceYear || 6500,
        icon: car.icon || '⛽',
        badge: car.plate
      });
    }
  };

  // Handlers for priser
  const handlePetrolPriceChange = (val) => {
    setPetrolPrice(val);
    setIsPetrolManual(true);
  };

  const handleResetPetrolPrice = () => {
    setPetrolPrice(DEFAULT_STANDARDS.petrolPricePerLitre);
    setIsPetrolManual(false);
  };

  const handleSpotPriceChange = (val) => {
    setSpotPriceDk1(Number(val));
    setIsSpotManual(true);
  };

  const handleResetSpotPrice = () => {
    setSpotPriceDk1(liveSpotPrice);
    setIsSpotManual(false);
    setTariffBandMode('auto');
  };

  const handlePriceAreaChange = (newArea) => {
    setPriceArea(newArea);
    setIsSpotManual(false);
  };

  const handleSelectHourPrice = (selectedSpot, hourNumber) => {
    setSpotPriceDk1(Number(selectedSpot));
    setIsSpotManual(true);
    if (typeof hourNumber === 'number') {
      setTariffBandMode(getTariffBandForHour(hourNumber));
    }
  };

  const handleSelectCarSideFromBar = (side) => {
    setCarEditorTab(side);
    setActiveView('cars');
  };

  // 5. Beregninger
  const kmPerKwh = currentEv.kmPerKwh || 5.8;
  const kmPerLitre = currentPetrol.kmPerLitre || 18.0;

  const spotInklMoms = Number((Math.max(0, spotPriceDk1) * 1.25).toFixed(2));

  const tariffOptions = {
    hourNum: priceMeta.danishHour ?? 12,
    monthNum: priceMeta.danishMonth ?? 12,
    bandOverride: tariffBandMode === 'auto' ? null : tariffBandMode
  };

  const activeTariff = getN1TariffBreakdown(tariffOptions);
  const homeElectricityPrice = calculateConsumerHomePriceN1(spotPriceDk1, tariffOptions);

  const effectiveKwhPrice = calculateEffectiveElectricityPrice({
    homePriceKwh: homeElectricityPrice,
    publicPriceKwh: DEFAULT_STANDARDS.publicChargingPriceKwh,
    homeChargingPercent: homeSharePercent
  });

  const calculations = calculateAnnualRunningCosts({
    annualKm,
    evKmPerKwh: kmPerKwh,
    effectiveElectricityPrice: effectiveKwhPrice,
    evHalfYearTax: currentEv.halfYearTax,
    evAnnualService: currentEv.annualService,
    evAnnualInsurance: currentEv.insuranceYear,
    evPrice: currentEv.price,

    petrolKmPerLitre: kmPerLitre,
    petrolPricePerLitre: petrolPrice,
    petrolHalfYearTax: currentPetrol.halfYearTax,
    petrolAnnualService: currentPetrol.annualService,
    petrolAnnualInsurance: currentPetrol.insuranceYear,
    petrolPrice: currentPetrol.price,

    ownershipYears: DEFAULT_STANDARDS.ownershipYears
  });

  const isEvWinner = calculations.savings.annualTotal >= 0;

  return (
    <div>
      {/* 1. Header */}
      <Header
        dk1Price={spotPriceDk1}
        spotInklMoms={spotInklMoms}
        isLiveLoading={isLiveLoading}
        priceArea={priceArea}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenPricesTab={() => setActiveView('prices')}
      />

      {/* 2. Fast Duel-bjælke: Grøn Elbil VS Rød Benzinbil */}
      <CarMatchupBar
        evCar={currentEv}
        petrolCar={currentPetrol}
        kmPerKwh={kmPerKwh}
        kmPerLitre={kmPerLitre}
        calculations={calculations}
        onSelectCarSide={handleSelectCarSideFromBar}
      />

      {/* 3. Hovedfaner (4 rene visninger) */}
      <TabNav activeView={activeView} onChangeView={setActiveView} />

      {/* 4. Aktiv Fane */}
      {activeView === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.18s ease-out' }}>
          <VerdictCard
            calculations={calculations}
            evName={currentEv.name}
            petrolName={currentPetrol.name}
            onOpenBreakeven={() => setShowBreakevenModal(true)}
          />

          <DrivingInputs annualKm={annualKm} onChangeKm={setAnnualKm} />

          <TcoBreakdown
            calculations={calculations}
            evName={currentEv.name}
            petrolName={currentPetrol.name}
          />
        </div>
      )}

      {activeView === 'cars' && (
        <div style={{ animation: 'fadeIn 0.18s ease-out' }}>
          <ModelSelector
            evCars={PRESET_EV_CARS}
            petrolCars={PRESET_PETROL_CARS}
            currentEv={currentEv}
            currentPetrol={currentPetrol}
            selectedEv={selectedEv}
            selectedPetrol={selectedPetrol}
            isCustomEv={isCustomEv}
            isCustomPetrol={isCustomPetrol}
            activeTab={carEditorTab}
            onTabChange={setCarEditorTab}
            onSelectEv={handleSelectEv}
            onSelectPetrol={handleSelectPetrol}
            onEditEvField={handleEditEvField}
            onEditPetrolField={handleEditPetrolField}
            onApplyCarFromPlate={handleApplyCarFromPlate}
          />
        </div>
      )}

      {activeView === 'prices' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.18s ease-out' }}>
          <div className="duel-grid">
            <PriceInputs
              spotPriceDk1={spotPriceDk1}
              spotInklMoms={spotInklMoms}
              homePriceKwh={homeElectricityPrice}
              effectiveKwhPrice={effectiveKwhPrice}
              homeSharePercent={homeSharePercent}
              onChangeHomeSharePercent={setHomeSharePercent}
              isLiveLoading={isLiveLoading}
              priceArea={priceArea}
              priceMeta={priceMeta}
              activeTariff={activeTariff}
              tariffBandMode={tariffBandMode}
              onChangeTariffBand={setTariffBandMode}
              onChangePriceArea={handlePriceAreaChange}
              onSpotPriceChange={handleSpotPriceChange}
              isSpotManual={isSpotManual}
              onResetSpotPrice={handleResetSpotPrice}
              liveSpotPrice={liveSpotPrice}
            />

            <PetrolPriceInput
              petrolPrice={petrolPrice}
              onChangePetrolPrice={handlePetrolPriceChange}
              defaultPetrolPrice={DEFAULT_STANDARDS.petrolPricePerLitre}
              isPetrolManual={isPetrolManual}
              onResetPetrolPrice={handleResetPetrolPrice}
              kmPerLitre={kmPerLitre}
              kmPerKwh={kmPerKwh}
              effectiveKwhPrice={effectiveKwhPrice}
            />
          </div>

          <SmartChargingAdvisor
            hours={hourlyData}
            priceArea={priceArea}
            kmPerKwh={kmPerKwh}
            onToggleChart={() => setShowHourlyChart((prev) => !prev)}
            isChartOpen={showHourlyChart}
          />

          {showHourlyChart && (
            <HourlyPriceChart
              hours={hourlyData}
              onSelectHourPrice={handleSelectHourPrice}
              priceArea={priceArea}
            />
          )}
        </div>
      )}

      {activeView === 'route' && (
        <div style={{ animation: 'fadeIn 0.18s ease-out' }}>
          <TripCostCalculator
            currentEv={currentEv}
            currentPetrol={currentPetrol}
            kmPerKwh={kmPerKwh}
            kmPerLitre={kmPerLitre}
            petrolPrice={petrolPrice}
            homeElectricityPrice={homeElectricityPrice}
          />
        </div>
      )}

      {/* 5. Breakeven Modal */}
      <BreakevenModal
        isOpen={showBreakevenModal}
        onClose={() => setShowBreakevenModal(false)}
        calculations={calculations}
        evName={currentEv.name}
        petrolName={currentPetrol.name}
      />

      {/* 6. Sticky Bottom Verdict Bar */}
      <div className="sticky-verdict-bar">
        <div className="sticky-verdict-inner">
          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '700' }}>
              {isEvWinner ? 'Elbil sparer pr. år' : 'Benzin sparer pr. år'}
            </div>
            <div
              style={{
                fontSize: '1.2rem',
                fontWeight: '900',
                color: isEvWinner ? 'var(--ev-text)' : 'var(--petrol-text)'
              }}
            >
              {formatCurrency(Math.abs(calculations.savings.annualTotal))}
              <span style={{ fontSize: '0.76rem', fontWeight: '600', color: 'var(--text-muted)', marginLeft: '6px' }}>
                ({formatCurrency(Math.abs(calculations.savings.monthlyTotal))} / md.)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowBreakevenModal(true)}
            style={{
              background: isEvWinner ? 'var(--ev-gradient)' : 'var(--petrol-gradient)',
              border: 'none',
              borderRadius: '10px',
              padding: '10px 15px',
              color: '#ffffff',
              fontSize: '0.82rem',
              fontWeight: '800',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: isEvWinner ? '0 4px 14px var(--ev-glow)' : '0 4px 14px var(--petrol-glow)'
            }}
          >
            <span>Se Breakeven</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
