import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { getCurrencyInfo, convertCurrency } from '../services/teleport';
import { calculateCostFromDB } from '../services/costCalculator';

const LIFESTYLES = ['Student', 'Professional', 'Family', 'Backpacker'];
const DURATIONS = [1, 2, 3, 6, 12];
const IDR_COUNTRIES = ['Indonesia'];

const LIFESTYLE_ICONS = {
  Student: '🎓', Professional: '💼', Family: '👨‍👩‍👧', Backpacker: '🎒',
};

const BREAKDOWN_ICONS = {
  housing: '🏠', food: '🍽️', transport: '🚌', utilities: '📡', leisure: '🎭',
};

const BREAKDOWN_COLORS = {
  housing: '#4A90D9', food: '#5CB85C', transport: '#F5A623', utilities: '#9B59B6', leisure: '#E74C3C',
};

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
  { code: 'KRW', symbol: '₩', name: 'Korean Won' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
];

const LIFESTYLE_TIPS = {
  Student: [
    { icon: '🏠', title: 'Consider student housing', desc: 'You can save up to $150–$250 per month.' },
    { icon: '🚌', title: 'Use public transportation', desc: 'Monthly passes are more affordable!' },
    { icon: '🍳', title: 'Cook at home', desc: 'Cooking at home can save you up to $100 per month.' },
  ],
  Professional: [
    { icon: '💻', title: 'Use co-working spaces', desc: 'Can reduce office costs significantly.' },
    { icon: '🥗', title: 'Meal prep on weekends', desc: 'Cut food expenses by preparing meals in advance.' },
    { icon: '🚲', title: 'Bike commuting', desc: 'Consider biking for short distances.' },
  ],
  Family: [
    { icon: '🏘️', title: 'Family-friendly areas', desc: 'Better school access and community.' },
    { icon: '🛒', title: 'Bulk buying', desc: 'Wholesale stores lower grocery bills.' },
    { icon: '🎫', title: 'Family transport cards', desc: 'Bundle savings for the whole family.' },
  ],
  Backpacker: [
    { icon: '🛏️', title: 'Stay in hostels', desc: 'Shared dorms cut costs dramatically.' },
    { icon: '🎟️', title: 'City tourism cards', desc: 'Bundle transport and attractions.' },
    { icon: '🍲', title: 'Cook in hostel kitchens', desc: 'Save money by cooking your own meals.' },
  ],
};

export default function Home({ user }) {
  const navigate = useNavigate();
  const [cities, setCities] = useState([]);
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [lifestyle, setLifestyle] = useState('Student');
  const [months, setMonths] = useState(5);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showConverter, setShowConverter] = useState(false);
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('IDR');
  const [convertAmount, setConvertAmount] = useState('');
  const [convertedResult, setConvertedResult] = useState(null);
  const [converting, setConverting] = useState(false);

  useEffect(() => { fetchCities(); }, []);

  async function fetchCities() {
    const { data } = await supabase.from('cities').select('*');
    if (data) {
      setCities(data);
      const uniqueCountries = [...new Set(data.map(c => c.country))];
      setCountries(uniqueCountries);
    }
  }

  const filteredCities = cities.filter(c => c.country === selectedCountry);

  async function handleConvert() {
    if (!convertAmount) return;
    setConverting(true);
    const converted = await convertCurrency(parseFloat(convertAmount), toCurrency, fromCurrency);
    const fromInfo = CURRENCIES.find(c => c.code === fromCurrency);
    const toInfo = CURRENCIES.find(c => c.code === toCurrency);
    setConvertedResult({ amount: converted, fromInfo, toInfo });
    setConverting(false);
  }

  async function handleCalculate() {
    if (!user) { navigate('/login'); return; }
    if (!selectedCity) { setError('Please select a city'); return; }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const currencyInfo = getCurrencyInfo(selectedCountry) || { code: 'USD', symbol: '$' };
      const calc = await calculateCostFromDB(selectedCity, selectedCountry, lifestyle, months);

      if (!calc) {
        setError('No data found for this city. Try another city.');
        setLoading(false);
        return;
      }

      let monthly = calc.monthly;
      let total = calc.total;
      let breakdown = calc.breakdown;

      if (!IDR_COUNTRIES.includes(selectedCountry)) {
        monthly = await convertCurrency(calc.monthly, currencyInfo.code, 'USD');
        total = await convertCurrency(calc.total, currencyInfo.code, 'USD');
        breakdown = {};
        for (const [key, val] of Object.entries(calc.breakdown)) {
          breakdown[key] = await convertCurrency(val, currencyInfo.code, 'USD');
        }
      }

      setResult({
        ...calc,
        city: selectedCity,
        country: selectedCountry,
        currency: currencyInfo,
        monthly,
        total,
        breakdown,
      });
    } catch (e) {
      setError('Could not fetch city data. Try another city.');
    }
    setLoading(false);
  }

  const fmt = (val, symbol) => {
    if (!val) return `${symbol || '$'}0`;
    return `${symbol || '$'}${Math.round(val).toLocaleString('id-ID')}`;
  };

  const swapCurrency = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setConvertedResult(null);
  };

  const totalBreakdown = result ? Object.values(result.breakdown).reduce((a, b) => a + b, 0) : 0;

  return (
    <div style={s.page}>
      {/* HEADER */}
      <header style={s.header}>
        {/* LEFT: Sign In */}
        <div style={s.headerLeft}>
          {user ? (
            <button style={s.loginBtn} onClick={() => navigate('/dashboard')}>
              📊 Dashboard
            </button>
          ) : (
            <button style={s.loginBtn} onClick={() => navigate('/login')}>
              Sign In
            </button>
          )}
        </div>

        {/* CENTER: Logo */}
        <div style={s.headerCenter}>
          <span style={s.logoEmoji}>🌍</span>
          <div>
            <div style={s.logoText}>CostAhead</div>
            <div style={s.tagline}>Plan Better, Live Smarter</div>
          </div>
        </div>

        {/* RIGHT: Currency Converter */}
        <div style={s.headerRight}>
          <button style={s.converterToggle} onClick={() => setShowConverter(!showConverter)}>
            💱 Currency Converter
          </button>
        </div>
      </header>

      {/* CURRENCY CONVERTER DROPDOWN */}
      {showConverter && (
        <div style={s.converterDropdown}>
          <div style={s.converterInner}>
            <div style={s.converterRow}>
              <div style={s.field}>
                <label style={s.label}>Amount</label>
                <input style={s.input} type="number" placeholder="Enter amount..."
                  value={convertAmount} onChange={e => { setConvertAmount(e.target.value); setConvertedResult(null); }} />
              </div>
              <div style={s.field}>
                <label style={s.label}>From</label>
                <select style={s.select} value={fromCurrency} onChange={e => { setFromCurrency(e.target.value); setConvertedResult(null); }}>
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
                </select>
              </div>
              <button style={s.swapBtn} onClick={swapCurrency}>⇄</button>
              <div style={s.field}>
                <label style={s.label}>To</label>
                <select style={s.select} value={toCurrency} onChange={e => { setToCurrency(e.target.value); setConvertedResult(null); }}>
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
                </select>
              </div>
              <button style={s.convertBtn} onClick={handleConvert} disabled={converting}>
                {converting ? '...' : 'Convert'}
              </button>
            </div>
            {convertedResult && (
              <div style={s.convertedBox}>
                <span style={s.convertedFrom}>{convertedResult.fromInfo.symbol}{parseFloat(convertAmount).toLocaleString('id-ID')} {convertedResult.fromInfo.code}</span>
                <span style={s.arrow}>→</span>
                <span style={s.convertedTo}>{convertedResult.toInfo.symbol}{Math.round(convertedResult.amount).toLocaleString('id-ID')} {convertedResult.toInfo.code}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* HERO - CENTER */}
      <section style={s.hero}>
        <div style={s.badge}>✈️ PLAN YOUR ADVENTURE</div>
        <h1 style={s.title}>
          Predict Your Living Cost<br />
          <span style={s.titleBlue}>Anywhere in the World</span>
        </h1>
        <p style={s.subtitle}>
          Get an estimate of your monthly living expenses based on your <b>destination and lifestyle.</b>
        </p>
        {!user && (
          <div style={s.loginPrompt}>
            🔒 <span onClick={() => navigate('/login')} style={s.loginLink}>Sign in</span> to calculate your living cost
          </div>
        )}
      </section>

      {/* CALCULATOR */}
      <div style={s.calcCard}>
        <div style={s.calcRow}>
          <div style={s.field}>
            <label style={s.label}>Destination</label>
            <select style={s.select} value={selectedCountry} onChange={e => { setSelectedCountry(e.target.value); setSelectedCity(''); }}>
              <option value="">📍 Select Country</option>
              {countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={s.field}>
            <label style={s.label}>City</label>
            <select style={s.select} value={selectedCity} onChange={e => setSelectedCity(e.target.value)} disabled={!selectedCountry}>
              <option value="">🏙️ Select City</option>
              {filteredCities.map(c => <option key={c.id} value={c.city}>{c.city}</option>)}
            </select>
          </div>
          <div style={s.field}>
            <label style={s.label}>Lifestyle</label>
            <select style={s.select} value={lifestyle} onChange={e => setLifestyle(e.target.value)}>
              {LIFESTYLES.map(l => <option key={l} value={l}>{LIFESTYLE_ICONS[l]} {l}</option>)}
            </select>
          </div>
          <div style={s.field}>
            <label style={s.label}>Stay Duration</label>
            <select style={s.select} value={months} onChange={e => setMonths(Number(e.target.value))}>
              {DURATIONS.map(d => <option key={d} value={d}>{d} Month{d > 1 ? 's' : ''}</option>)}
            </select>
          </div>
          <button style={s.calcBtn} onClick={handleCalculate} disabled={loading}>
            {loading ? '⏳ Loading...' : 'Calculate My Cost →'}
          </button>
        </div>
        {error && <p style={s.error}>⚠️ {error}</p>}
        <p style={s.calcNote}>💡 Data from Numbeo and other reliable sources.</p>
      </div>

      {/* RESULT */}
      {result && (
        <div style={s.resultGrid}>
          <div style={s.resultLeft}>
            <div style={s.resultLabel}>Estimated Monthly Cost</div>
            <div style={s.resultValue}>{fmt(result.monthly, result?.currency?.symbol)}</div>
            <div style={s.resultRange}>(± {fmt(Math.round(result.monthly * 0.1), result?.currency?.symbol)})</div>
            <div style={s.lifestyleTag}>{LIFESTYLE_ICONS[result.lifestyle]} {result.lifestyle} • {result.city}, {result.country}</div>
            <div style={s.divider} />
            <div style={s.resultLabel}>Total for {result.months} Month(s)</div>
            <div style={s.totalValue}>{fmt(result.total, result?.currency?.symbol)}</div>
            <div style={s.resultRange}>(± {fmt(Math.round(result.total * 0.1), result?.currency?.symbol)})</div>
          </div>

          <div style={s.resultMiddle}>
            <div style={s.breakdownTitle}>Cost Breakdown <span style={s.perMonth}>(per month)</span></div>
            {Object.entries(result.breakdown).map(([key, val]) => {
              const pct = totalBreakdown > 0 ? Math.round((val / totalBreakdown) * 100) : 0;
              return (
                <div key={key} style={s.breakdownRow}>
                  <div style={s.breakdownLeft}>
                    <span style={s.breakdownIcon}>{BREAKDOWN_ICONS[key] || '💰'}</span>
                    <span style={s.breakdownName}>{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                  </div>
                  <div style={s.barWrap}>
                    <div style={{ ...s.bar, width: `${pct}%`, background: BREAKDOWN_COLORS[key] || '#3b5bdb' }} />
                  </div>
                  <div style={s.breakdownRight}>
                    <span style={s.breakdownVal}>{fmt(val, result?.currency?.symbol)}</span>
                    <span style={s.breakdownPct}>{pct}%</span>
                  </div>
                </div>
              );
            })}
            <p style={s.breakdownNote}>* Percentages may not add up to 100% due to rounding.</p>
          </div>

          <div style={s.resultRight}>
            <div style={s.tipsTitle}>🌿 Tips to Save More</div>
            {(LIFESTYLE_TIPS[result.lifestyle] || []).map((tip, i) => (
              <div key={i} style={s.tipItem}>
                <div style={s.tipIcon}>{tip.icon}</div>
                <div>
                  <div style={s.tipName}>{tip.title}</div>
                  <div style={s.tipDesc}>{tip.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={s.footerNote}>
        ℹ️ All estimates are approximate and may vary based on personal spending habits.
      </div>
    </div>
  );
}

const s = {
  page: { fontFamily: "'Segoe UI', sans-serif", minHeight: '100vh', background: '#f0f4ff' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 40px', background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', position: 'sticky', top: 0, zIndex: 100 },
  headerLeft: { flex: 1 },
  headerCenter: { display: 'flex', alignItems: 'center', gap: 10, flex: 1, justifyContent: 'center' },
  headerRight: { flex: 1, display: 'flex', justifyContent: 'flex-end' },
  logoEmoji: { fontSize: 28 },
  logoText: { fontWeight: 800, fontSize: 18, color: '#1a1a2e' },
  tagline: { color: '#aaa', fontSize: 11 },
  loginBtn: { background: 'linear-gradient(135deg, #1e3a8a, #3b5bdb)', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 18px', fontWeight: 700, cursor: 'pointer', fontSize: 13 },
  converterToggle: { background: '#e8f0fe', color: '#3b5bdb', border: '1.5px solid #c5d8ff', borderRadius: 10, padding: '8px 16px', fontWeight: 700, cursor: 'pointer', fontSize: 13 },
  converterDropdown: { background: '#fff', borderBottom: '1px solid #e0e7ff', boxShadow: '0 4px 16px rgba(59,91,219,0.1)' },
  converterInner: { maxWidth: 960, margin: '0 auto', padding: '20px' },
  converterRow: { display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' },
  convertedBox: { marginTop: 14, background: 'linear-gradient(135deg, #e8f0fe, #f0f4ff)', borderRadius: 10, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' },
  convertedFrom: { fontSize: 16, fontWeight: 700, color: '#555' },
  arrow: { fontSize: 20, color: '#3b5bdb' },
  convertedTo: { fontSize: 22, fontWeight: 900, color: '#3b5bdb' },
  hero: { textAlign: 'center', padding: '60px 20px 30px', maxWidth: 700, margin: '0 auto' },
  badge: { display: 'inline-block', background: '#e8f0fe', color: '#3b5bdb', borderRadius: 20, padding: '5px 14px', fontSize: 11, fontWeight: 700, marginBottom: 16, letterSpacing: 1 },
  title: { fontSize: 44, fontWeight: 900, margin: '0 0 14px', color: '#1a1a2e', lineHeight: 1.2 },
  titleBlue: { color: '#3b5bdb' },
  subtitle: { color: '#666', fontSize: 16 },
  loginPrompt: { marginTop: 16, background: '#fff', borderRadius: 10, padding: '10px 20px', display: 'inline-block', fontSize: 14, color: '#555' },
  loginLink: { color: '#3b5bdb', fontWeight: 700, cursor: 'pointer' },
  calcCard: { background: '#fff', borderRadius: 16, padding: '24px 28px', margin: '0 40px 24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  calcRow: { display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' },
  field: { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 140 },
  label: { fontSize: 12, color: '#666', marginBottom: 6, fontWeight: 600 },
  select: { padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e0e7ff', fontSize: 14, background: '#f8faff', outline: 'none' },
  input: { padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e0e7ff', fontSize: 14, background: '#f8faff', outline: 'none' },
  calcBtn: { background: 'linear-gradient(135deg, #1e3a8a, #3b5bdb)', color: '#fff', border: 'none', borderRadius: 10, padding: '11px 24px', fontWeight: 700, cursor: 'pointer', fontSize: 14, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(59,91,219,0.3)' },
  swapBtn: { background: '#e8f0fe', color: '#3b5bdb', border: 'none', borderRadius: 10, padding: '10px 14px', fontWeight: 800, cursor: 'pointer', fontSize: 16 },
  convertBtn: { background: '#3b5bdb', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, cursor: 'pointer', fontSize: 14 },
  error: { color: '#e03131', marginTop: 10, fontWeight: 600 },
  calcNote: { color: '#aaa', fontSize: 12, marginTop: 10 },
  resultGrid: { display: 'grid', gridTemplateColumns: '260px 1fr 260px', gap: 16, margin: '0 40px 24px' },
  resultLeft: { background: 'linear-gradient(160deg, #1e3a8a, #3b5bdb)', borderRadius: 16, padding: '28px 24px', color: '#fff' },
  resultLabel: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 6 },
  resultValue: { fontSize: 32, fontWeight: 900, color: '#fff', marginBottom: 4 },
  resultRange: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 16 },
  lifestyleTag: { background: 'rgba(255,255,255,0.15)', borderRadius: 20, padding: '6px 14px', fontSize: 11, color: '#fff', fontWeight: 600, display: 'inline-block' },
  divider: { height: 1, background: 'rgba(255,255,255,0.2)', margin: '20px 0' },
  totalValue: { fontSize: 26, fontWeight: 900, color: '#fff', marginBottom: 4 },
  resultMiddle: { background: '#fff', borderRadius: 16, padding: '24px 28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  breakdownTitle: { fontWeight: 800, fontSize: 16, color: '#1a1a2e', marginBottom: 20 },
  perMonth: { color: '#aaa', fontWeight: 400, fontSize: 13 },
  breakdownRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 },
  breakdownLeft: { display: 'flex', alignItems: 'center', gap: 8, width: 130 },
  breakdownIcon: { fontSize: 18 },
  breakdownName: { fontSize: 14, color: '#333', fontWeight: 500 },
  barWrap: { flex: 1, height: 8, background: '#f0f0f0', borderRadius: 4, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 4, transition: 'width 0.5s ease' },
  breakdownRight: { display: 'flex', alignItems: 'center', gap: 10, width: 120, justifyContent: 'flex-end' },
  breakdownVal: { fontSize: 13, fontWeight: 700, color: '#1a1a2e' },
  breakdownPct: { fontSize: 12, color: '#aaa', width: 35, textAlign: 'right' },
  breakdownNote: { fontSize: 11, color: '#bbb', marginTop: 12 },
  resultRight: { background: '#fff', borderRadius: 16, padding: '24px 22px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  tipsTitle: { fontWeight: 800, fontSize: 16, color: '#1a1a2e', marginBottom: 16 },
  tipItem: { display: 'flex', gap: 12, marginBottom: 16, alignItems: 'flex-start' },
  tipIcon: { fontSize: 24, background: '#f0f4ff', borderRadius: 10, padding: '8px', minWidth: 40, textAlign: 'center' },
  tipName: { fontWeight: 700, fontSize: 13, color: '#1a1a2e', marginBottom: 4 },
  tipDesc: { fontSize: 12, color: '#888', lineHeight: 1.4 },
  footerNote: { textAlign: 'center', padding: '16px 20px 30px', color: '#aaa', fontSize: 12 },
};