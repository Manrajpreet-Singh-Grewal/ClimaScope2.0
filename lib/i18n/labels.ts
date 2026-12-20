import type { Language } from '../schemas';

export interface UiLabels {
  appName: string;
  backHome: string;
  tabClaim: string;
  tabTimeMachine: string;
  tabLive: string;
  showMath: string;
  dataHonesty: string;
  exportCard: string;
  hypothesisTitle: string;
  hypothesisPrompt: string;
  guessRising: string;
  guessFlat: string;
  guessFalling: string;
  revealData: string;
  readingLevel: string;
  grade6: string;
  grade10: string;
  grade12: string;
  readAloud: string;
  stopReading: string;
  testClaimBtn: string;
  placeholderClaim: string;
  honestChart: string;
  misleadingChart: string;
  truncateYAxis: string;
  cherryPickWindow: string;
  unpinModelSeam: string;
  cachedSnapshot: string;
  liveData: string;
}

export const UI_LABELS: Record<Language, UiLabels> = {
  en: {
    appName: 'ClimaScope',
    backHome: 'Home',
    tabClaim: 'Claim Tester',
    tabTimeMachine: 'Time Machine',
    tabLive: 'Earth × Space Live',
    showMath: 'Show the Math',
    dataHonesty: 'Data Honesty X-Ray',
    exportCard: 'Export Card',
    hypothesisTitle: 'Hypothesis First',
    hypothesisPrompt: 'Before revealing the real curve, what do you think the multi-decade data shows?',
    guessRising: 'Increasing',
    guessFlat: 'Roughly Flat',
    guessFalling: 'Decreasing',
    revealData: 'Lock Guess & Reveal Data',
    readingLevel: 'Reading Level',
    grade6: 'Grade 6',
    grade10: 'Grade 10',
    grade12: 'Grade 12',
    readAloud: 'Read Aloud',
    stopReading: 'Stop Audio',
    testClaimBtn: 'Verify Claim',
    placeholderClaim: 'Type a climate question or paste a headline / WhatsApp forward...',
    honestChart: 'HONEST CHART',
    misleadingChart: 'MISLEADING',
    truncateYAxis: 'Truncate Y-Axis',
    cherryPickWindow: 'Cherry-Pick 4-Year Window',
    unpinModelSeam: 'Unpin Model Seam (2017 Jump)',
    cachedSnapshot: 'Cached Snapshot',
    liveData: 'Live Feed',
  },
  hi: {
    appName: 'क्लाइमास्कोप',
    backHome: 'होम',
    tabClaim: 'दावा जांच',
    tabTimeMachine: 'टाइम मशीन',
    tabLive: 'पृथ्वी × अंतरिक्ष लाइव',
    showMath: 'गणित देखें',
    dataHonesty: 'डेटा सत्यता एक्स-रे',
    exportCard: 'कार्ड निर्यात करें',
    hypothesisTitle: 'पहले अनुमान लगाएं',
    hypothesisPrompt: 'असली ग्राफ़ देखने से पहले, आपको क्या लगता है कि कई दशकों का डेटा क्या दिखाएगा?',
    guessRising: 'बढ़ रहा है',
    guessFlat: 'लगभग स्थिर',
    guessFalling: 'घट रहा है',
    revealData: 'अनुमान लॉक करें और डेटा देखें',
    readingLevel: 'पढ़ने का स्तर',
    grade6: 'कक्षा 6',
    grade10: 'कक्षा 10',
    grade12: 'कक्षा 12',
    readAloud: 'सुनें',
    stopReading: 'ऑडियो रोकें',
    testClaimBtn: 'दावा जांचें',
    placeholderClaim: 'कोई जलवायु प्रश्न लिखें या कोई हेडलाइन / फ़ॉरवर्ड पेस्ट करें...',
    honestChart: 'ईमानदार चार्ट',
    misleadingChart: 'भ्रामक चार्ट',
    truncateYAxis: 'Y-अक्ष काटें',
    cherryPickWindow: 'केवल 4 साल चुनें',
    unpinModelSeam: 'मॉडल सीम हटाएं (2017 उछाल)',
    cachedSnapshot: 'कैश्ड स्नैपशॉट',
    liveData: 'लाइव डेटा',
  },
  pa: {
    appName: 'ਕਲਾਈਮਾਸਕੋਪ',
    backHome: 'ਹੋਮ',
    tabClaim: 'ਦਾਅਵਾ ਜਾਂਚ',
    tabTimeMachine: 'ਟਾਈਮ ਮਸ਼ੀਨ',
    tabLive: 'ਧਰਤੀ × ਪੁਲਾੜ ਲਾਈਵ',
    showMath: 'ਗਣਿਤ ਦੇਖੋ',
    dataHonesty: 'ਡੇਟਾ ਸੱਚਾਈ ਐਕਸ-ਰੇ',
    exportCard: 'ਕਾਰਡ ਨਿਰਯਾਤ ਕਰੋ',
    hypothesisTitle: 'ਪਹਿਲਾਂ ਅੰਦਾਜ਼ਾ ਲਾਓ',
    hypothesisPrompt: 'ਅਸਲੀ ਗ੍ਰਾਫ਼ ਦੇਖਣ ਤੋਂ ਪਹਿਲਾਂ, ਤੁਹਾਨੂੰ ਕੀ ਲੱਗਦਾ ਹੈ ਕਿ ਦਹਾਕਿਆਂ ਦਾ ਡੇਟਾ ਕੀ ਦਿਖਾਏਗਾ?',
    guessRising: 'ਵੱਧ ਰਿਹਾ ਹੈ',
    guessFlat: 'ਲਗਭਗ ਸਥਿਰ',
    guessFalling: 'ਘੱਟ ਰਿਹਾ ਹੈ',
    revealData: 'ਅੰਦਾਜ਼ਾ ਲਾਓ ਤੇ ਡੇਟਾ ਦੇਖੋ',
    readingLevel: 'ਪੜ੍ਹਨ ਦਾ ਪੱਧਰ',
    grade6: 'ਜਮਾਤ 6',
    grade10: 'ਜਮਾਤ 10',
    grade12: 'ਜਮਾਤ 12',
    readAloud: 'ਸੁਣੋ',
    stopReading: 'ਆਡੀਓ ਰੋਕੋ',
    testClaimBtn: 'ਦਾਅਵਾ ਜਾਂਚੋ',
    placeholderClaim: 'ਕੋਈ ਜਲਵਾਯੂ ਸਵਾਲ ਲਿਖੋ ਜਾਂ ਹੈੱਡਲਾਈਨ ਪੇਸਟ ਕਰੋ...',
    honestChart: 'ਈਮਾਨਦਾਰ ਚਾਰਟ',
    misleadingChart: 'ਗੁੰਮਰਾਹਕੁੰਨ ਚਾਰਟ',
    truncateYAxis: 'Y-ਧੁਰਾ ਕੱਟੋ',
    cherryPickWindow: 'ਸਿਰਫ਼ 4 ਸਾਲ ਚੁਣੋ',
    unpinModelSeam: 'ਮਾਡਲ ਸੀਮ ਹਟਾਓ (2017 ਛਾਲ)',
    cachedSnapshot: 'ਕੈਸ਼ਡ ਸਨੈਪਸ਼ਾਟ',
    liveData: 'ਲਾਈਵ ਡੇਟਾ',
  },
};
