import type { ClaimMetric, Language, ReadingLevel, Verdict } from './schemas';

export interface CityPreset {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
}

export interface ClaimPreset {
  id: string;
  cityId: string;
  claim: string;
  shortTitle: string;
  tag: string;
  metric: ClaimMetric;
  seasonLabel: string;
  months: number[];
  startYear: number;
  fallbackKey?: 'ludhiana-may' | 'delhi-april' | 'mumbai-monsoon';
  isLiveTabShortcut?: boolean;
}

export const INDIAN_CITIES: CityPreset[] = [
  { id: 'ludhiana', name: 'Ludhiana', region: 'Punjab, India', latitude: 30.901, longitude: 75.8573 },
  { id: 'delhi', name: 'New Delhi', region: 'Delhi NCR, India', latitude: 28.6139, longitude: 77.209 },
  { id: 'mumbai', name: 'Mumbai', region: 'Maharashtra, India', latitude: 19.076, longitude: 72.8777 },
  { id: 'bengaluru', name: 'Bengaluru', region: 'Karnataka, India', latitude: 12.9716, longitude: 77.5946 },
  { id: 'chennai', name: 'Chennai', region: 'Tamil Nadu, India', latitude: 13.0827, longitude: 80.2707 },
  { id: 'kolkata', name: 'Kolkata', region: 'West Bengal, India', latitude: 22.5726, longitude: 88.3639 },
  { id: 'jaipur', name: 'Jaipur', region: 'Rajasthan, India', latitude: 26.9124, longitude: 75.7873 },
  { id: 'amritsar', name: 'Amritsar', region: 'Punjab, India', latitude: 31.634, longitude: 74.8723 },
  { id: 'hyderabad', name: 'Hyderabad', region: 'Telangana, India', latitude: 17.385, longitude: 78.4867 },
  { id: 'ahmedabad', name: 'Ahmedabad', region: 'Gujarat, India', latitude: 23.0225, longitude: 72.5714 },
  { id: 'shimla', name: 'Shimla', region: 'Himachal Pradesh, India', latitude: 31.1048, longitude: 77.1734 },
  { id: 'guwahati', name: 'Guwahati', region: 'Assam, India', latitude: 26.1445, longitude: 91.7362 },
];

export const CLAIM_PRESETS: ClaimPreset[] = [
  {
    id: 'ludhiana-may',
    cityId: 'ludhiana',
    claim: 'Are May afternoons in Ludhiana hotter now than in 1995?',
    shortTitle: 'Ludhiana May Heatwaves',
    tag: 'Punjab · Temperature · ERA5',
    metric: 'temperature_max',
    seasonLabel: 'May Afternoon Max Temp',
    months: [5],
    startYear: 1985,
    fallbackKey: 'ludhiana-may',
  },
  {
    id: 'mumbai-monsoon',
    cityId: 'mumbai',
    claim: "Did Mumbai's monsoon rainfall shift over the last 40 years?",
    shortTitle: 'Mumbai Monsoon Shift',
    tag: 'Maharashtra · Rainfall · ERA5',
    metric: 'precipitation_sum',
    seasonLabel: 'June–Sept Monsoon Total',
    months: [6, 7, 8, 9],
    startYear: 1985,
    fallbackKey: 'mumbai-monsoon',
  },
  {
    id: 'solar-storm-live',
    cityId: 'delhi',
    claim: 'Is a major geomagnetic solar storm active near Earth right now?',
    shortTitle: 'Live Geomagnetic Storm Check',
    tag: 'Space Weather · NOAA SWPC',
    metric: 'solar_kp',
    seasonLabel: 'Live Planetary Kp Index',
    months: [1],
    startYear: 2024,
    isLiveTabShortcut: true,
  },
  {
    id: 'delhi-april',
    cityId: 'delhi',
    claim: "How does Delhi's April heat compare across 80 years of ERA5 data?",
    shortTitle: 'Delhi 80-Year April Heat',
    tag: 'Delhi NCR · 1945–2025 · ERA5',
    metric: 'temperature_max',
    seasonLabel: 'April Afternoon Max Temp',
    months: [4],
    startYear: 1945,
    fallbackKey: 'delhi-april',
  },
];

export function findCityByName(name: string): CityPreset | undefined {
  const norm = name.trim().toLowerCase();
  if (!norm) return undefined;
  return INDIAN_CITIES.find(
    (c) =>
      c.id === norm ||
      c.name.toLowerCase() === norm ||
      (norm === 'delhi' && c.id === 'delhi') ||
      (norm === 'bangalore' && c.id === 'bengaluru') ||
      (norm === 'bombay' && c.id === 'mumbai') ||
      (norm === 'calcutta' && c.id === 'kolkata') ||
      (norm === 'madras' && c.id === 'chennai'),
  );
}

export function buildDeterministicExplanation(params: {
  claim: string;
  verdict: Verdict;
  readingLevel: ReadingLevel;
  language: Language;
  stats: {
    city: string;
    metricLabel: string;
    unit: string;
    periodLabel: string;
    baselineAvg: number;
    recentAvg: number;
    slopePerDecade: number;
    totalChange: number;
    anomaly: number;
    highestYear: number;
    highestValue: number;
    lowestYear: number;
    lowestValue: number;
    sampleCount: number;
    dataSource: string;
    isFallback: boolean;
  };
}): {
  headline: string;
  body: string;
  keyTakeaways: string[];
  caveat: string;
  mode: 'deterministic';
} {
  const { verdict, readingLevel, language, stats } = params;
  const dirEn =
    stats.slopePerDecade > 0.05
      ? 'rising'
      : stats.slopePerDecade < -0.05
        ? 'falling'
        : 'mostly flat';
  const sign = stats.totalChange >= 0 ? '+' : '';
  const slopeSign = stats.slopePerDecade >= 0 ? '+' : '';

  const verdictEnMap: Record<Verdict, string> = {
    VERIFIED: 'Verified by ERA5 data',
    PARTIALLY_SUPPORTED: 'Partially supported — check the swings',
    EXAGGERATED: 'Trend is real, headline is exaggerated',
    CHERRY_PICKED: 'Short window vs full record mismatch',
    REFUTED: 'Refuted by the long-term record',
  };

  const verdictHiMap: Record<Verdict, string> = {
    VERIFIED: 'ERA5 डेटा से पुष्टि हुई',
    PARTIALLY_SUPPORTED: 'आंशिक रूप से समर्थित — उतार-चढ़ाव देखें',
    EXAGGERATED: 'रुझान असली है, पर दावा बढ़ा-चढ़ाकर है',
    CHERRY_PICKED: 'छोटा समय-खंड पूरे रिकॉर्ड से अलग है',
    REFUTED: 'दीर्घकालिक डेटा इस दावे का खंडन करता है',
  };

  const verdictPaMap: Record<Verdict, string> = {
    VERIFIED: 'ERA5 ਡੇਟਾ ਰਾਹੀਂ ਪੁਸ਼ਟੀ ਹੋਈ',
    PARTIALLY_SUPPORTED: 'ਅੰਸ਼ਿਕ ਸਮਰਥਨ — ਸਾਲਾਨਾ ਬਦਲਾਅ ਦੇਖੋ',
    EXAGGERATED: 'ਰੁਝਾਨ ਸਹੀ ਹੈ, ਪਰ ਦਾਅਵਾ ਵਧਾ-ਚੜ੍ਹਾ ਕੇ ਹੈ',
    CHERRY_PICKED: 'ਛੋਟਾ ਸਮਾਂ ਪੂਰੇ ਰਿਕਾਰਡ ਨਾਲ ਮੇਲ ਨਹੀਂ ਖਾਂਦਾ',
    REFUTED: 'ਲੰਬੇ ਸਮੇਂ ਦਾ ਰਿਕਾਰਡ ਇਸ ਦਾਅਵੇ ਨੂੰ ਨਕਾਰਦਾ ਹੈ',
  };

  if (language === 'hi') {
    const body =
      readingLevel === 'g6'
        ? `${stats.city} में ${stats.periodLabel} के बीच ${stats.metricLabel} का पुराना औसत ${stats.baselineAvg}${stats.unit} था और हाल के वर्षों में ${stats.recentAvg}${stats.unit} है। यानी यह ${sign}${stats.totalChange}${stats.unit} बदला है। सबसे अधिक मान ${stats.highestYear} (${stats.highestValue}${stats.unit}) और सबसे कम ${stats.lowestYear} (${stats.lowestValue}${stats.unit}) में दर्ज हुआ।`
        : readingLevel === 'g10'
          ? `${stats.sampleCount} वर्षों के पिन किए गए ERA5 रिकॉर्ड में ${stats.city} का ${stats.metricLabel} हर दशक में ${slopeSign}${stats.slopePerDecade}${stats.unit} की दर से बदल रहा है। आधार औसत (${stats.baselineAvg}${stats.unit}) से हालिया औसत (${stats.recentAvg}${stats.unit}) में कुल अंतर ${sign}${stats.totalChange}${stats.unit} है।`
          : `ऑर्डिनरी लीस्ट स्क्वेयर्स (OLS) रैखिक प्रतिगमन के अनुसार ${stats.city} (${stats.periodLabel}, n=${stats.sampleCount}) में ${stats.metricLabel} की ढलान ${slopeSign}${stats.slopePerDecade}${stats.unit}/दशक है। हालिया विचलन (anomaly) आधार अवधि से ${stats.anomaly >= 0 ? '+' : ''}${stats.anomaly}${stats.unit} दर्ज किया गया है। यह ग्रिड-आधारित पुनः-विश्लेषण (reanalysis) डेटा है, एकल थर्मामीटर रीडिंग नहीं।`;

    return {
      headline: verdictHiMap[verdict],
      body,
      keyTakeaways: [
        `पुराना बनाम नया औसत: ${stats.baselineAvg}${stats.unit} → ${stats.recentAvg}${stats.unit} (${sign}${stats.totalChange}${stats.unit})`,
        `दशक दर (OLS ढलान): ${slopeSign}${stats.slopePerDecade}${stats.unit} प्रति दशक`,
        `चरम वर्ष: उच्चतम ${stats.highestYear} (${stats.highestValue}${stats.unit}), न्यूनतम ${stats.lowestYear} (${stats.lowestValue}${stats.unit})`,
      ],
      caveat: `स्रोत: ${stats.dataSource}। लगभग 25 किमी ग्रिड औसत और ~5 दिन की देरी लागू होती है।`,
      mode: 'deterministic',
    };
  }

  if (language === 'pa') {
    const body =
      readingLevel === 'g6'
        ? `${stats.city} ਵਿੱਚ ${stats.periodLabel} ਦੌਰਾਨ ${stats.metricLabel} ਦੀ ਪੁਰਾਣੀ ਔਸਤ ${stats.baselineAvg}${stats.unit} ਸੀ ਅਤੇ ਹੁਣ ${stats.recentAvg}${stats.unit} ਹੈ। ਕੁੱਲ ਬਦਲਾਅ ${sign}${stats.totalChange}${stats.unit} ਹੈ। ਸਭ ਤੋਂ ਵੱਧ ${stats.highestYear} (${stats.highestValue}${stats.unit}) ਅਤੇ ਸਭ ਤੋਂ ਘੱਟ ${stats.lowestYear} (${stats.lowestValue}${stats.unit}) ਵਿੱਚ ਸੀ।`
        : readingLevel === 'g10'
          ? `${stats.sampleCount} ਸਾਲਾਂ ਦੇ ERA5 ਰਿਕਾਰਡ ਮੁਤਾਬਕ ${stats.city} ਦਾ ${stats.metricLabel} ਹਰ ਦਹਾਕੇ ${slopeSign}${stats.slopePerDecade}${stats.unit} ਦੀ ਰਫ਼ਤਾਰ ਨਾਲ ਬਦਲ ਰਿਹਾ ਹੈ। ਪੁਰਾਣੀ ਔਸਤ (${stats.baselineAvg}${stats.unit}) ਤੋਂ ਹਾਲੀਆ ਔਸਤ (${stats.recentAvg}${stats.unit}) ਵਿੱਚ ਫ਼ਰਕ ${sign}${stats.totalChange}${stats.unit} ਹੈ।`
          : `OLS ਲੀਨੀਅਰ ਰਿਗ੍ਰੇਸ਼ਨ ਅਨੁਸਾਰ ${stats.city} (${stats.periodLabel}, n=${stats.sampleCount}) ਵਿੱਚ ${stats.metricLabel} ਦੀ ਢਲਾਣ ${slopeSign}${stats.slopePerDecade}${stats.unit}/ਦਹਾਕਾ ਹੈ। ਹਾਲੀਆ ਵਿਘਨ (anomaly) ${stats.anomaly >= 0 ? '+' : ''}${stats.anomaly}${stats.unit} ਹੈ। ਇਹ ~25 km ਗ੍ਰਿਡ ਡੇਟਾ ਹੈ, ਇੱਕ ਘਰੇਲੂ ਥਰਮਾਮੀਟਰ ਦੀ ਰੀਡਿੰਗ ਨਹੀਂ।`;

    return {
      headline: verdictPaMap[verdict],
      body,
      keyTakeaways: [
        `ਔਸਤ ਤੁਲਨਾ: ${stats.baselineAvg}${stats.unit} → ${stats.recentAvg}${stats.unit} (${sign}${stats.totalChange}${stats.unit})`,
        `ਪ੍ਰਤੀ ਦਹਾਕਾ ਰਫ਼ਤਾਰ: ${slopeSign}${stats.slopePerDecade}${stats.unit}`,
        `ਸਭ ਤੋਂ ਉੱਚਾ/ਨੀਵਾਂ ਸਾਲ: ${stats.highestYear} (${stats.highestValue}${stats.unit}) / ${stats.lowestYear} (${stats.lowestValue}${stats.unit})`,
      ],
      caveat: `ਸਰੋਤ: ${stats.dataSource}। ਲਗਭਗ 25 km ਗ੍ਰਿਡ ਸੈੱਲ ਅਤੇ ~5 ਦਿਨ ਦੀ ਦੇਰੀ।`,
      mode: 'deterministic',
    };
  }

  // English
  const body =
    readingLevel === 'g6'
      ? `Think of the weather chart like a long movie, not one snapshot. In ${stats.city}, the older years averaged ${stats.baselineAvg}${stats.unit}, and the latest years averaged ${stats.recentAvg}${stats.unit} — a shift of ${sign}${stats.totalChange}${stats.unit}. Overall, the line is ${dirEn}. The highest year was ${stats.highestYear} (${stats.highestValue}${stats.unit}) and the lowest was ${stats.lowestYear} (${stats.lowestValue}${stats.unit}).`
      : readingLevel === 'g10'
        ? `Across ${stats.sampleCount} years of pinned ERA5 observations (${stats.periodLabel}), ${stats.city}'s ${stats.metricLabel.toLowerCase()} changed at an average rate of ${slopeSign}${stats.slopePerDecade}${stats.unit} per decade. Comparing the baseline period (${stats.baselineAvg}${stats.unit}) with the recent period (${stats.recentAvg}${stats.unit}) yields a net difference of ${sign}${stats.totalChange}${stats.unit}. Notice how individual outlier years still swing above and below the trend line.`
        : `Ordinary least squares (OLS) regression across ${stats.sampleCount} annual points (${stats.periodLabel}) in ${stats.city} gives a slope of ${slopeSign}${stats.slopePerDecade}${stats.unit}/decade (baseline ${stats.baselineAvg}${stats.unit} → recent ${stats.recentAvg}${stats.unit}, net Δ = ${sign}${stats.totalChange}${stats.unit}, latest anomaly = ${stats.anomaly >= 0 ? '+' : ''}${stats.anomaly}${stats.unit}). Pinning models=era5 prevents the artificial ~0.8–1.0°C step discontinuity introduced by Open-Meteo's default best_match model switch on 2017-01-01.`;

  return {
    headline: verdictEnMap[verdict],
    body,
    keyTakeaways: [
      `Baseline vs recent average: ${stats.baselineAvg}${stats.unit} → ${stats.recentAvg}${stats.unit} (${sign}${stats.totalChange}${stats.unit})`,
      `Deterministic OLS slope: ${slopeSign}${stats.slopePerDecade}${stats.unit} per decade`,
      `Extremes on record: high ${stats.highestYear} (${stats.highestValue}${stats.unit}), low ${stats.lowestYear} (${stats.lowestValue}${stats.unit})`,
    ],
    caveat: `Source: ${stats.dataSource}. Reanalysis represents a ~25 km grid-cell average with an approximate 5-day publication lag${stats.isFallback ? ' (serving bundled offline snapshot).' : '.'}`,
    mode: 'deterministic',
  };
}
