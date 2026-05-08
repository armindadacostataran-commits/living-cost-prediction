const BASE = "https://api.teleport.org/api";

export async function getCityDetails2(slug) {
  try {
    const citySlug = slug.split('-')[0];
    const res = await fetch(`${BASE}/urban_areas/slug:${citySlug}/details/`);
    if (!res.ok) {
      const res2 = await fetch(`${BASE}/urban_areas/slug:${slug}/details/`);
      if (!res2.ok) return null;
      return res2.json();
    }
    return res.json();
  } catch (e) {
    return null;
  }
}

const CURRENCY_MAP = {
  'Germany': { code: 'EUR', symbol: '€' },
  'France': { code: 'EUR', symbol: '€' },
  'Netherlands': { code: 'EUR', symbol: '€' },
  'Spain': { code: 'EUR', symbol: '€' },
  'Italy': { code: 'EUR', symbol: '€' },
  'Portugal': { code: 'EUR', symbol: '€' },
  'Belgium': { code: 'EUR', symbol: '€' },
  'Austria': { code: 'EUR', symbol: '€' },
  'Greece': { code: 'EUR', symbol: '€' },
  'Finland': { code: 'EUR', symbol: '€' },
  'Ireland': { code: 'EUR', symbol: '€' },
  'Switzerland': { code: 'CHF', symbol: 'CHF' },
  'Norway': { code: 'NOK', symbol: 'kr' },
  'Sweden': { code: 'SEK', symbol: 'kr' },
  'Denmark': { code: 'DKK', symbol: 'kr' },
  'Poland': { code: 'PLN', symbol: 'zł' },
  'Czech Republic': { code: 'CZK', symbol: 'Kč' },
  'Hungary': { code: 'HUF', symbol: 'Ft' },
  'Romania': { code: 'RON', symbol: 'lei' },
  'Turkey': { code: 'TRY', symbol: '₺' },
  'Russia': { code: 'RUB', symbol: '₽' },
  'Ukraine': { code: 'UAH', symbol: '₴' },
  'United Kingdom': { code: 'GBP', symbol: '£' },
  'United States': { code: 'USD', symbol: '$' },
  'Canada': { code: 'CAD', symbol: 'CA$' },
  'Mexico': { code: 'MXN', symbol: 'MX$' },
  'Brazil': { code: 'BRL', symbol: 'R$' },
  'Argentina': { code: 'ARS', symbol: 'AR$' },
  'Colombia': { code: 'COP', symbol: 'COP$' },
  'Chile': { code: 'CLP', symbol: 'CLP$' },
  'Peru': { code: 'PEN', symbol: 'S/.' },
  'Ecuador': { code: 'USD', symbol: '$' },
  'Japan': { code: 'JPY', symbol: '¥' },
  'China': { code: 'CNY', symbol: '¥' },
  'South Korea': { code: 'KRW', symbol: '₩' },
  'India': { code: 'INR', symbol: '₹' },
  'Indonesia': { code: 'IDR', symbol: 'Rp' },
  'Malaysia': { code: 'MYR', symbol: 'RM' },
  'Thailand': { code: 'THB', symbol: '฿' },
  'Philippines': { code: 'PHP', symbol: '₱' },
  'Vietnam': { code: 'VND', symbol: '₫' },
  'Singapore': { code: 'SGD', symbol: 'S$' },
  'Hong Kong': { code: 'HKD', symbol: 'HK$' },
  'Taiwan': { code: 'TWD', symbol: 'NT$' },
  'Pakistan': { code: 'PKR', symbol: '₨' },
  'Bangladesh': { code: 'BDT', symbol: '৳' },
  'Sri Lanka': { code: 'LKR', symbol: 'Rs' },
  'Nepal': { code: 'NPR', symbol: 'Rs' },
  'UAE': { code: 'AED', symbol: 'د.إ' },
  'Saudi Arabia': { code: 'SAR', symbol: '﷼' },
  'Qatar': { code: 'QAR', symbol: 'ر.ق' },
  'Kuwait': { code: 'KWD', symbol: 'د.ك' },
  'Israel': { code: 'ILS', symbol: '₪' },
  'Jordan': { code: 'JOD', symbol: 'JD' },
  'South Africa': { code: 'ZAR', symbol: 'R' },
  'Egypt': { code: 'EGP', symbol: 'E£' },
  'Nigeria': { code: 'NGN', symbol: '₦' },
  'Kenya': { code: 'KES', symbol: 'KSh' },
  'Ghana': { code: 'GHS', symbol: 'GH₵' },
  'Morocco': { code: 'MAD', symbol: 'MAD' },
  'Australia': { code: 'AUD', symbol: 'A$' },
  'New Zealand': { code: 'NZD', symbol: 'NZ$' },
};

export function getCurrencyInfo(country) {
  return CURRENCY_MAP[country] || { code: 'USD', symbol: '$' };
}

export async function convertCurrency(amount, targetCurrency, fromCurrency = 'USD') {
  if (!amount || targetCurrency === fromCurrency) return amount;
  try {
    const res = await fetch(`https://api.frankfurter.app/latest?from=${fromCurrency}&to=${targetCurrency}`);
    const data = await res.json();
    const rate = data.rates[targetCurrency];
    if (!rate) return amount;
    return Math.round(amount * rate);
  } catch (e) {
    return amount;
  }
}