import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  CircleAlert,
  CloudUpload,
  Image as ImageIcon,
  Leaf,
  LoaderCircle,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sprout,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import VoiceMitra from './VoiceMitra'
import './App.css'

type Language = 'en' | 'te' | 'hi'
type HealthStatus = 'checking' | 'ready' | 'degraded' | 'offline'

type Translation = {
  navOverview: string
  navHow: string
  language: string
  badge: string
  heroTitle: string
  heroBody: string
  heroAction: string
  heroNote: string
  heroStamp: string
  heroCaptionTitle: string
  heroCaptionBody: string
  inputFact: string
  inputFactDetail: string
  leafFact: string
  leafFactDetail: string
  workspaceEyebrow: string
  workspaceTitle: string
  workspaceBody: string
  modelPill: string
  uploadHeading: string
  uploadHint: string
  dropTitle: string
  dropBody: string
  browse: string
  camera: string
  fileNote: string
  selected: string
  removeImage: string
  analyze: string
  analyzing: string
  resultHeading: string
  resultSubheading: string
  loadingDetail: string
  waitingTitle: string
  waitingBody: string
  waitingStatus: string
  confidence: string
  topThree: string
  confident: string
  uncertain: string
  threshold: string
  treatmentNote: string
  advisoryTitle: string
  advisorySubtitle: string
  advisoryLoading: string
  advisoryError: string
  advisoryVerified: string
  advisoryGeneral: string
  advisoryLimited: string
  advisoryUncertain: string
  advisoryUnknown: string
  advisorySymptoms: string
  advisoryCauses: string
  advisoryPrevention: string
  advisoryNextSteps: string
  advisorySources: string
  advisoryVerifiedEvidence: string
  advisoryGeneralEvidence: string
  stepsEyebrow: string
  stepsTitle: string
  photoTag: string
  analyzeTag: string
  reviewTag: string
  stepOne: string
  stepOneBody: string
  stepTwo: string
  stepTwoBody: string
  stepThree: string
  stepThreeBody: string
  privacy: string
  footer: string
  apiReady: string
  apiDegraded: string
  apiOffline: string
  apiChecking: string
  genericError: string
  tooLarge: string
  notImage: string
  fileUnreadable: string
  backToTop: string
}

const translations: Record<Language, Translation> = {
  en: {
    navOverview: 'Overview',
    navHow: 'How it works',
    language: 'Choose language',
    badge: 'AI-powered crop care',
    heroTitle: 'A healthier harvest starts with a single leaf.',
    heroBody:
      'Get a thoughtful first look at crop health. Add a clear leaf photo and KrishiMitra AI will compare it with its supported classes.',
    heroAction: 'Start a leaf scan',
    heroNote: 'Designed for the people who grow our future.',
    heroStamp: 'GROW WITH CARE',
    heroCaptionTitle: 'Rooted in better care',
    heroCaptionBody: 'Small observations. Stronger seasons.',
    inputFact: '224 × 224',
    inputFactDetail: 'model image input',
    leafFact: 'Leaf-first',
    leafFactDetail: 'simple crop checks',
    workspaceEyebrow: 'Your crop check',
    workspaceTitle: 'Let’s look a little closer.',
    workspaceBody: 'Upload a leaf photo to get a model prediction and confidence score.',
    modelPill: 'LiteRT model',
    uploadHeading: 'Add a leaf photo',
    uploadHint: 'A clear, well-lit photo works best',
    dropTitle: 'Drop your image here',
    dropBody: 'or choose a photo from your device',
    browse: 'Browse photos',
    camera: 'Use camera',
    fileNote: 'JPG, PNG or WebP · Up to 10 MB',
    selected: 'Selected image',
    removeImage: 'Remove image',
    analyze: 'Analyze leaf',
    analyzing: 'Checking your image…',
    resultHeading: 'Your crop insight',
    resultSubheading: 'Model output',
    loadingDetail: 'Looking at the leaf pattern and matching model classes.',
    waitingTitle: 'Your insight will appear here',
    waitingBody: 'Add a leaf photo and start a scan to see the model output.',
    waitingStatus: 'Waiting for a photo',
    confidence: 'Confidence',
    topThree: 'Top predictions',
    confident: 'Higher confidence',
    uncertain: 'Uncertain result',
    threshold: 'Below 70% confidence, the result is marked uncertain.',
    treatmentNote: 'No pesticide or dosage recommendations',
    advisoryTitle: 'Crop Doctor guidance',
    advisorySubtitle: 'Curated information for this model label',
    advisoryLoading: 'Loading crop guidance…',
    advisoryError: 'Crop guidance is temporarily unavailable.',
    advisoryVerified: 'Source-backed',
    advisoryGeneral: 'General information',
    advisoryLimited: 'Details under review',
    advisoryUncertain: 'No disease advice',
    advisoryUnknown: 'No verified details',
    advisorySymptoms: 'Common visible symptoms',
    advisoryCauses: 'Possible causes',
    advisoryPrevention: 'Preventive measures',
    advisoryNextSteps: 'Safe next steps',
    advisorySources: 'Agricultural references',
    advisoryVerifiedEvidence: 'Verified agricultural guidance',
    advisoryGeneralEvidence: 'General information',
    stepsEyebrow: 'FROM PHOTO TO INSIGHT',
    stepsTitle: 'A simple way to check crop health',
    photoTag: '01 / PHOTO',
    analyzeTag: '02 / ANALYZE',
    reviewTag: '03 / REVIEW',
    stepOne: 'Add a photo',
    stepOneBody: 'Choose a clear image of one leaf.',
    stepTwo: 'Run the model',
    stepTwoBody: 'The image is sent to the configured KrishiMitra API.',
    stepThree: 'Review the result',
    stepThreeBody: 'See the model class and its confidence—not a treatment plan.',
    privacy: 'Your image is used for this request and is not saved by this page.',
    footer: 'Made for a more resilient harvest.',
    apiReady: 'AI service ready',
    apiDegraded: 'Model needs attention',
    apiOffline: 'Service offline',
    apiChecking: 'Connecting…',
    genericError: 'The image could not be analyzed. Please try again.',
    tooLarge: 'Please choose an image smaller than 10 MB.',
    notImage: 'Choose a JPG, PNG or WebP image.',
    fileUnreadable: 'This image could not be read. Please choose another.',
    backToTop: 'Back to top',
  },
  te: {
    navOverview: 'అవలోకనం',
    navHow: 'ఇది ఎలా పనిచేస్తుంది',
    language: 'భాషను ఎంచుకోండి',
    badge: 'AI ఆధారిత పంట సంరక్షణ',
    heroTitle: 'ఆరోగ్యమైన పంట ప్రయాణం ఒక ఆకుతో మొదలవుతుంది.',
    heroBody:
      'పంట ఆరోగ్యంపై తొలి అంచనాను పొందండి. ఆకును స్పష్టంగా కనిపించే ఫోటోను జోడించండి; KrishiMitra AI దాన్ని తన తరగతులతో పోలుస్తుంది.',
    heroAction: 'ఆకు పరీక్ష ప్రారంభించండి',
    heroNote: 'మన భవిష్యత్తును పెంచే రైతుల కోసం.',
    heroStamp: 'శ్రద్ధతో సాగు',
    heroCaptionTitle: 'మంచి సంరక్షణతో',
    heroCaptionBody: 'చిన్న పరిశీలనలు. బలమైన పంటలు.',
    inputFact: '224 × 224',
    inputFactDetail: 'మోడల్ చిత్ర పరిమాణం',
    leafFact: 'ఆకు ఆధారితం',
    leafFactDetail: 'సులభమైన పంట పరిశీలన',
    workspaceEyebrow: 'మీ పంట పరిశీలన',
    workspaceTitle: 'మరింత దగ్గరగా పరిశీలిద్దాం.',
    workspaceBody: 'మోడల్ అంచనా మరియు నమ్మక స్థాయిని చూడటానికి ఆకు ఫోటోను అప్‌లోడ్ చేయండి.',
    modelPill: 'LiteRT మోడల్',
    uploadHeading: 'ఆకు ఫోటో జోడించండి',
    uploadHint: 'స్పష్టమైన, వెలుతురు ఉన్న ఫోటో ఉత్తమం',
    dropTitle: 'మీ చిత్రాన్ని ఇక్కడ వదలండి',
    dropBody: 'లేదా మీ పరికరం నుంచి ఫోటో ఎంచుకోండి',
    browse: 'ఫోటోలు చూడండి',
    camera: 'కెమెరా ఉపయోగించండి',
    fileNote: 'JPG, PNG లేదా WebP · గరిష్ఠం 10 MB',
    selected: 'ఎంచుకున్న చిత్రం',
    removeImage: 'చిత్రాన్ని తొలగించండి',
    analyze: 'ఆకును విశ్లేషించండి',
    analyzing: 'చిత్రాన్ని పరిశీలిస్తున్నాం…',
    resultHeading: 'మీ పంట సమాచారం',
    resultSubheading: 'మోడల్ ఫలితం',
    loadingDetail: 'ఆకు నమూనాను పరిశీలించి మోడల్ తరగతులతో సరిపోలుస్తున్నాం.',
    waitingTitle: 'మీ ఫలితం ఇక్కడ కనిపిస్తుంది',
    waitingBody: 'మోడల్ ఫలితాన్ని చూడటానికి ఆకు ఫోటో జోడించి పరీక్ష ప్రారంభించండి.',
    waitingStatus: 'ఫోటో కోసం వేచి ఉంది',
    confidence: 'నమ్మక స్థాయి',
    topThree: 'ముఖ్య అంచనాలు',
    confident: 'ఎక్కువ నమ్మకం',
    uncertain: 'నిర్ధారణ లేదు',
    threshold: 'నమ్మక స్థాయి 70% కంటే తక్కువైతే ఫలితం నిర్ధారణలేనిదిగా చూపబడుతుంది.',
    treatmentNote: 'పురుగుమందు లేదా మోతాదు సూచనలు లేవు',
    advisoryTitle: 'పంట వైద్యుని మార్గదర్శకం',
    advisorySubtitle: 'ఈ మోడల్ లేబుల్‌కు కూర్చిన సమాచారం',
    advisoryLoading: 'పంట మార్గదర్శకాన్ని లోడ్ చేస్తున్నాం…',
    advisoryError: 'పంట మార్గదర్శకం తాత్కాలికంగా అందుబాటులో లేదు.',
    advisoryVerified: 'మూలాధారంతో',
    advisoryGeneral: 'సాధారణ సమాచారం',
    advisoryLimited: 'వివరాలు సమీక్షలో ఉన్నాయి',
    advisoryUncertain: 'వ్యాధి సలహా లేదు',
    advisoryUnknown: 'ధృవీకరించిన వివరాలు లేవు',
    advisorySymptoms: 'సాధారణంగా కనిపించే లక్షణాలు',
    advisoryCauses: 'సాధ్యమైన కారణాలు',
    advisoryPrevention: 'నివారణ చర్యలు',
    advisoryNextSteps: 'సురక్షిత తదుపరి చర్యలు',
    advisorySources: 'వ్యవసాయ ఆధారాలు',
    advisoryVerifiedEvidence: 'ధృవీకరించిన వ్యవసాయ మార్గదర్శకం',
    advisoryGeneralEvidence: 'సాధారణ సమాచారం',
    stepsEyebrow: 'ఫోటో నుంచి సమాచారం వరకు',
    stepsTitle: 'పంట ఆరోగ్యాన్ని సులభంగా పరిశీలించండి',
    photoTag: '01 / ఫోటో',
    analyzeTag: '02 / విశ్లేషణ',
    reviewTag: '03 / ఫలితం',
    stepOne: 'ఫోటో జోడించండి',
    stepOneBody: 'ఒక ఆకుకు స్పష్టమైన చిత్రాన్ని ఎంచుకోండి.',
    stepTwo: 'మోడల్‌ను నడపండి',
    stepTwoBody: 'చిత్రం కాన్ఫిగర్ చేసిన KrishiMitra APIకి పంపబడుతుంది.',
    stepThree: 'ఫలితాన్ని చూడండి',
    stepThreeBody: 'మోడల్ తరగతి, నమ్మక స్థాయిని చూడండి—చికిత్స సూచన కాదు.',
    privacy: 'ఈ అభ్యర్థన కోసం మాత్రమే చిత్రం ఉపయోగించబడుతుంది; ఈ పేజీ దాన్ని సేవ్ చేయదు.',
    footer: 'మరింత స్థిరమైన పంటల కోసం.',
    apiReady: 'AI సేవ సిద్ధంగా ఉంది',
    apiDegraded: 'మోడల్‌ను పరిశీలించాలి',
    apiOffline: 'సేవ అందుబాటులో లేదు',
    apiChecking: 'కనెక్ట్ అవుతోంది…',
    genericError: 'చిత్రాన్ని విశ్లేషించలేకపోయాం. మళ్లీ ప్రయత్నించండి.',
    tooLarge: '10 MB కంటే చిన్న చిత్రాన్ని ఎంచుకోండి.',
    notImage: 'JPG, PNG లేదా WebP చిత్రాన్ని ఎంచుకోండి.',
    fileUnreadable: 'ఈ చిత్రాన్ని చదవలేకపోయాం. మరో చిత్రాన్ని ఎంచుకోండి.',
    backToTop: 'పైకి వెళ్లండి',
  },
  hi: {
    navOverview: 'अवलोकन',
    navHow: 'यह कैसे काम करता है',
    language: 'भाषा चुनें',
    badge: 'AI आधारित फसल देखभाल',
    heroTitle: 'स्वस्थ फसल की शुरुआत एक पत्ती से होती है।',
    heroBody:
      'फसल के स्वास्थ्य की शुरुआती जानकारी पाएँ। पत्ती की साफ़ तस्वीर जोड़ें; KrishiMitra AI उसे अपनी उपलब्ध श्रेणियों से मिलाएगा।',
    heroAction: 'पत्ती की जाँच शुरू करें',
    heroNote: 'हमारा भविष्य उगाने वाले किसानों के लिए।',
    heroStamp: 'देखभाल से उगाएँ',
    heroCaptionTitle: 'बेहतर देखभाल की जड़ें',
    heroCaptionBody: 'छोटे निरीक्षण। बेहतर मौसम।',
    inputFact: '224 × 224',
    inputFactDetail: 'मॉडल छवि आकार',
    leafFact: 'पत्ती पर केंद्रित',
    leafFactDetail: 'आसान फसल जाँच',
    workspaceEyebrow: 'आपकी फसल की जाँच',
    workspaceTitle: 'थोड़ा और करीब से देखते हैं।',
    workspaceBody: 'मॉडल का अनुमान और भरोसे का स्तर देखने के लिए पत्ती की तस्वीर अपलोड करें।',
    modelPill: 'LiteRT मॉडल',
    uploadHeading: 'पत्ती की तस्वीर जोड़ें',
    uploadHint: 'साफ़ और अच्छी रोशनी वाली तस्वीर बेहतर है',
    dropTitle: 'अपनी तस्वीर यहाँ छोड़ें',
    dropBody: 'या अपने डिवाइस से तस्वीर चुनें',
    browse: 'तस्वीरें चुनें',
    camera: 'कैमरा खोलें',
    fileNote: 'JPG, PNG या WebP · अधिकतम 10 MB',
    selected: 'चुनी गई तस्वीर',
    removeImage: 'तस्वीर हटाएँ',
    analyze: 'पत्ती का विश्लेषण करें',
    analyzing: 'तस्वीर जाँची जा रही है…',
    resultHeading: 'आपकी फसल की जानकारी',
    resultSubheading: 'मॉडल का परिणाम',
    loadingDetail: 'पत्ती के पैटर्न को मॉडल की श्रेणियों से मिलाया जा रहा है।',
    waitingTitle: 'आपका परिणाम यहाँ दिखेगा',
    waitingBody: 'मॉडल का परिणाम देखने के लिए पत्ती की तस्वीर जोड़कर जाँच शुरू करें।',
    waitingStatus: 'तस्वीर की प्रतीक्षा है',
    confidence: 'भरोसे का स्तर',
    topThree: 'मुख्य अनुमान',
    confident: 'अधिक भरोसा',
    uncertain: 'अनिश्चित परिणाम',
    threshold: '70% से कम भरोसे वाले परिणाम को अनिश्चित दिखाया जाता है।',
    treatmentNote: 'कीटनाशक या मात्रा की सलाह नहीं',
    advisoryTitle: 'फसल डॉक्टर मार्गदर्शन',
    advisorySubtitle: 'इस मॉडल श्रेणी के लिए संकलित जानकारी',
    advisoryLoading: 'फसल संबंधी जानकारी लोड हो रही है…',
    advisoryError: 'फसल संबंधी जानकारी अभी उपलब्ध नहीं है।',
    advisoryVerified: 'स्रोत-आधारित',
    advisoryGeneral: 'सामान्य जानकारी',
    advisoryLimited: 'विवरण की समीक्षा जारी',
    advisoryUncertain: 'रोग संबंधी सलाह नहीं',
    advisoryUnknown: 'सत्यापित विवरण नहीं',
    advisorySymptoms: 'आम तौर पर दिखने वाले लक्षण',
    advisoryCauses: 'संभावित कारण',
    advisoryPrevention: 'रोकथाम के उपाय',
    advisoryNextSteps: 'सुरक्षित अगले कदम',
    advisorySources: 'कृषि संदर्भ',
    advisoryVerifiedEvidence: 'सत्यापित कृषि मार्गदर्शन',
    advisoryGeneralEvidence: 'सामान्य जानकारी',
    stepsEyebrow: 'तस्वीर से जानकारी तक',
    stepsTitle: 'फसल का स्वास्थ्य जाँचने का आसान तरीका',
    photoTag: '01 / तस्वीर',
    analyzeTag: '02 / जाँच',
    reviewTag: '03 / परिणाम',
    stepOne: 'तस्वीर जोड़ें',
    stepOneBody: 'एक पत्ती की साफ़ तस्वीर चुनें।',
    stepTwo: 'मॉडल चलाएँ',
    stepTwoBody: 'तस्वीर कॉन्फ़िगर किए गए KrishiMitra API को भेजी जाती है।',
    stepThree: 'परिणाम देखें',
    stepThreeBody: 'मॉडल की श्रेणी और भरोसे का स्तर देखें—यह उपचार योजना नहीं है।',
    privacy: 'तस्वीर का उपयोग इस अनुरोध के लिए होता है; यह पेज इसे सहेजता नहीं है।',
    footer: 'अधिक टिकाऊ फसल के लिए।',
    apiReady: 'AI सेवा तैयार है',
    apiDegraded: 'मॉडल पर ध्यान देना ज़रूरी है',
    apiOffline: 'सेवा उपलब्ध नहीं है',
    apiChecking: 'कनेक्ट हो रहा है…',
    genericError: 'तस्वीर का विश्लेषण नहीं हो सका। कृपया फिर कोशिश करें।',
    tooLarge: 'कृपया 10 MB से छोटी तस्वीर चुनें।',
    notImage: 'JPG, PNG या WebP तस्वीर चुनें।',
    fileUnreadable: 'यह तस्वीर पढ़ी नहीं जा सकी। दूसरी तस्वीर चुनें।',
    backToTop: 'ऊपर जाएँ',
  },
}

type RankedPrediction = {
  label: string
  crop: string | null
  disease: string
  confidence: number
}

type PredictionResponse = {
  predicted_disease: string | null
  crop: string | null
  confidence: number
  top_3_predictions: RankedPrediction[]
  status: 'confident' | 'uncertain'
}

type AdvisoryStatus = 'verified' | 'general' | 'limited' | 'uncertain' | 'unknown'
type AdvisoryEvidence = 'verified_agricultural_guidance' | 'general_information'

type AdvisoryItem = {
  text: string
  evidence_level: AdvisoryEvidence
  source_ids: string[]
}

type AdvisorySource = {
  source_id: string
  title: string
  organization: string
  url: string
}

type CropAdvisory = {
  label: string | null
  crop: string | null
  disease: string | null
  language: Language
  status: AdvisoryStatus
  summary: string
  disclaimer: string
  symptoms: AdvisoryItem[]
  possible_causes: AdvisoryItem[]
  preventive_measures: AdvisoryItem[]
  safe_next_steps: AdvisoryItem[]
  sources: AdvisorySource[]
}

const MAX_FILE_SIZE = 10 * 1024 * 1024
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function parsePrediction(value: unknown): PredictionResponse {
  if (!isRecord(value)) {
    throw new Error('The API returned an invalid response.')
  }

  const { predicted_disease, crop, confidence, top_3_predictions, status } = value
  if (
    !isNullableString(predicted_disease) ||
    !isNullableString(crop) ||
    typeof confidence !== 'number' ||
    !Number.isFinite(confidence) ||
    confidence < 0 ||
    confidence > 100 ||
    (status !== 'confident' && status !== 'uncertain') ||
    !Array.isArray(top_3_predictions) ||
    top_3_predictions.length === 0
  ) {
    throw new Error('The API returned an invalid prediction.')
  }

  const predictions = top_3_predictions.map((item): RankedPrediction => {
    if (
      !isRecord(item) ||
      typeof item.label !== 'string' ||
      !isNullableString(item.crop) ||
      typeof item.disease !== 'string' ||
      typeof item.confidence !== 'number' ||
      !Number.isFinite(item.confidence) ||
      item.confidence < 0 ||
      item.confidence > 100
    ) {
      throw new Error('The API returned an invalid top prediction.')
    }

    return {
      label: item.label,
      crop: item.crop,
      disease: item.disease,
      confidence: item.confidence,
    }
  })

  return {
    predicted_disease,
    crop,
    confidence,
    top_3_predictions: predictions,
    status,
  }
}

function displayLabel(label: string): string {
  return label
    .replace('___', ' · ')
    .replaceAll('_', ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function apiErrorMessage(value: unknown, fallback: string): string {
  if (isRecord(value) && typeof value.detail === 'string') {
    return value.detail
  }
  return fallback
}

function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'te' || value === 'hi'
}

function isAdvisoryStatus(value: unknown): value is AdvisoryStatus {
  return (
    value === 'verified' ||
    value === 'general' ||
    value === 'limited' ||
    value === 'uncertain' ||
    value === 'unknown'
  )
}

function parseAdvisoryItem(value: unknown): AdvisoryItem {
  if (
    !isRecord(value) ||
    typeof value.text !== 'string' ||
    (value.evidence_level !== 'verified_agricultural_guidance' &&
      value.evidence_level !== 'general_information') ||
    !Array.isArray(value.source_ids) ||
    !value.source_ids.every((sourceId) => typeof sourceId === 'string')
  ) {
    throw new Error('The advisory response contained an invalid item.')
  }
  return {
    text: value.text,
    evidence_level: value.evidence_level,
    source_ids: value.source_ids,
  }
}

function parseAdvisory(value: unknown): CropAdvisory {
  if (
    !isRecord(value) ||
    !isNullableString(value.label) ||
    !isNullableString(value.crop) ||
    !isNullableString(value.disease) ||
    !isLanguage(value.language) ||
    !isAdvisoryStatus(value.status) ||
    typeof value.summary !== 'string' ||
    typeof value.disclaimer !== 'string' ||
    !Array.isArray(value.symptoms) ||
    !Array.isArray(value.possible_causes) ||
    !Array.isArray(value.preventive_measures) ||
    !Array.isArray(value.safe_next_steps) ||
    !Array.isArray(value.sources)
  ) {
    throw new Error('The advisory response was invalid.')
  }

  const sources = value.sources.map((source): AdvisorySource => {
    if (
      !isRecord(source) ||
      typeof source.source_id !== 'string' ||
      typeof source.title !== 'string' ||
      typeof source.organization !== 'string' ||
      typeof source.url !== 'string'
    ) {
      throw new Error('The advisory response contained an invalid source.')
    }
    return {
      source_id: source.source_id,
      title: source.title,
      organization: source.organization,
      url: source.url,
    }
  })

  return {
    label: value.label,
    crop: value.crop,
    disease: value.disease,
    language: value.language,
    status: value.status,
    summary: value.summary,
    disclaimer: value.disclaimer,
    symptoms: value.symptoms.map(parseAdvisoryItem),
    possible_causes: value.possible_causes.map(parseAdvisoryItem),
    preventive_measures: value.preventive_measures.map(parseAdvisoryItem),
    safe_next_steps: value.safe_next_steps.map(parseAdvisoryItem),
    sources,
  }
}

function AdvisorySection({
  title,
  items,
  sources,
  t,
}: {
  title: string
  items: AdvisoryItem[]
  sources: AdvisorySource[]
  t: Translation
}) {
  if (items.length === 0) return null

  return (
    <section className="advisory-section" aria-label={title}>
      <h5>{title}</h5>
      <ul>
        {items.map((item, index) => (
          <li key={`${title}-${index}`}>
            <span className="advisory-evidence">
              {item.evidence_level === 'verified_agricultural_guidance'
                ? t.advisoryVerifiedEvidence
                : t.advisoryGeneralEvidence}
            </span>
            <p>{item.text}</p>
            {item.source_ids.length > 0 && (
              <span className="advisory-item-sources">
                {item.source_ids.map((sourceId) => {
                  const source = sources.find((candidate) => candidate.source_id === sourceId)
                  return source ? (
                    <a
                      key={sourceId}
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {source.organization}
                    </a>
                  ) : null
                })}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function HeroPlant({ t }: { t: Translation }) {
  return (
    <div className="hero-plant" aria-hidden="true">
      <div className="plant-orbit plant-orbit-one" />
      <div className="plant-orbit plant-orbit-two" />
      <div className="plant-stamp">
        <Sparkles size={15} strokeWidth={1.8} />
        <span>{t.heroStamp}</span>
      </div>
      <svg className="plant-art" viewBox="0 0 460 360" fill="none">
        <path d="M225 331C228 260 219 197 231 115" stroke="#E8F0D8" strokeWidth="6" strokeLinecap="round" />
        <path d="M225 329C187 270 151 221 103 184" stroke="#D8E9BF" strokeWidth="5" strokeLinecap="round" />
        <path d="M231 267C273 219 304 179 345 143" stroke="#D8E9BF" strokeWidth="5" strokeLinecap="round" />
        <path d="M230 201C192 160 174 124 163 82" stroke="#D8E9BF" strokeWidth="4" strokeLinecap="round" />
        <path d="M232 157C267 125 285 91 292 57" stroke="#D8E9BF" strokeWidth="4" strokeLinecap="round" />
        <path d="M206 338C202 293 204 250 225 220C246 251 251 294 244 338H206Z" fill="#F0E7C7" />
        <path d="M215 228C185 222 165 205 153 176C182 177 204 191 220 213L215 228Z" fill="#E0EAC7" />
        <path d="M152 177C176 188 197 202 216 222" stroke="#A3B881" strokeWidth="2" strokeLinecap="round" />
        <path d="M240 245C258 218 283 203 315 199C306 230 285 251 252 260L240 245Z" fill="#BDD09E" />
        <path d="M250 253C273 235 295 220 315 199" stroke="#8EAB6D" strokeWidth="2" strokeLinecap="round" />
        <path d="M216 179C188 160 175 133 176 98C205 112 224 137 227 169L216 179Z" fill="#C5D8A4" />
        <path d="M221 171C207 144 192 119 176 98" stroke="#8EAB6D" strokeWidth="2" strokeLinecap="round" />
        <path d="M242 143C241 110 252 81 279 55C291 87 285 118 258 145L242 143Z" fill="#E3EACB" />
        <path d="M250 139C259 110 270 82 279 55" stroke="#9FB47D" strokeWidth="2" strokeLinecap="round" />
        <path d="M217 258C187 246 164 247 138 263C164 281 193 283 220 270L217 258Z" fill="#D1DDB8" />
        <path d="M215 266C188 263 163 262 138 263" stroke="#9FB47D" strokeWidth="2" strokeLinecap="round" />
        <circle cx="102" cy="183" r="7" fill="#F4D88A" />
        <circle cx="346" cy="142" r="6" fill="#F4D88A" />
        <circle cx="163" cy="81" r="5" fill="#F4D88A" />
      </svg>
      <div className="plant-caption">
        <span className="caption-mark"><Leaf size={17} /></span>
        <div>
          <strong>{t.heroCaptionTitle}</strong>
          <span>{t.heroCaptionBody}</span>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [language, setLanguage] = useState<Language>('en')
  const [health, setHealth] = useState<HealthStatus>('checking')
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null)
  const [advisoryResult, setAdvisoryResult] = useState<{
    key: string
    response: CropAdvisory
  } | null>(null)
  const [advisoryFailure, setAdvisoryFailure] = useState<{
    key: string
    message: string
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const previewUrlRef = useRef<string | null>(null)
  const predictionControllerRef = useRef<AbortController | null>(null)
  const t = translations[language]
  const advisoryKey =
    prediction && prediction.top_3_predictions[0]
      ? `${prediction.top_3_predictions[0].label}:${prediction.confidence}:${language}`
      : null
  const advisory =
    advisoryKey && advisoryResult?.key === advisoryKey
      ? advisoryResult.response
      : null
  const advisoryError =
    advisoryKey && advisoryFailure?.key === advisoryKey
      ? advisoryFailure.message
      : null
  const advisoryLoading = Boolean(advisoryKey && !advisory && !advisoryError)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE}/health`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Health check failed')
        }
        const payload: unknown = await response.json()
        if (!isRecord(payload) || typeof payload.inference_ready !== 'boolean') {
          throw new Error('Health response was invalid')
        }
        setHealth(payload.inference_ready ? 'ready' : 'degraded')
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === 'AbortError') {
          return
        }
        setHealth('offline')
      })
    return () => {
      controller.abort()
      predictionControllerRef.current?.abort()
      predictionControllerRef.current = null
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!prediction) {
      return
    }

    const topPrediction = prediction.top_3_predictions[0]
    if (!topPrediction) return

    const controller = new AbortController()
    const requestKey = `${topPrediction.label}:${prediction.confidence}:${language}`
    fetch(`${API_BASE}/advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        label: topPrediction.label,
        confidence: prediction.confidence,
        language,
      }),
      signal: controller.signal,
    })
      .then(async (response) => {
        let payload: unknown
        try {
          payload = await response.json()
        } catch {
          throw new Error(t.advisoryError)
        }
        if (!response.ok) {
          throw new Error(t.advisoryError)
        }
        return parseAdvisory(payload)
      })
      .then((result) => {
        if (!controller.signal.aborted) {
          setAdvisoryResult({ key: requestKey, response: result })
          setAdvisoryFailure(null)
        }
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        setAdvisoryFailure({
          key: requestKey,
          message: cause instanceof Error ? cause.message : t.advisoryError,
        })
      })

    return () => controller.abort()
  }, [prediction, language, t.advisoryError])

  function cancelPendingPrediction() {
    const controller = predictionControllerRef.current
    if (!controller) return
    predictionControllerRef.current = null
    controller.abort()
    setLoading(false)
  }

  function chooseFile(candidate: File | undefined) {
    if (!candidate) return
    if (!candidate.type.startsWith('image/')) {
      setError(t.notImage)
      return
    }
    if (candidate.size > MAX_FILE_SIZE) {
      setError(t.tooLarge)
      return
    }
    cancelPendingPrediction()
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
    }
    const nextPreviewUrl = URL.createObjectURL(candidate)
    previewUrlRef.current = nextPreviewUrl
    setPreviewUrl(nextPreviewUrl)
    setFile(candidate)
    setPrediction(null)
    setError(null)
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    chooseFile(event.currentTarget.files?.[0])
    event.currentTarget.value = ''
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    chooseFile(event.dataTransfer.files[0])
  }

  async function analyzeImage() {
    if (!file || loading) return
    const controller = new AbortController()
    predictionControllerRef.current = controller
    setLoading(true)
    setError(null)
    setPrediction(null)
    const formData = new FormData()
    formData.append('file', file, file.name)

    try {
      const response = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      })
      let payload: unknown
      try {
        payload = await response.json()
      } catch {
        if (controller.signal.aborted) return
        throw new Error(t.genericError)
      }
      if (controller.signal.aborted) return
      if (!response.ok) {
        throw new Error(apiErrorMessage(payload, t.genericError))
      }
      setPrediction(parsePrediction(payload))
    } catch (cause) {
      if (controller.signal.aborted) return
      setError(cause instanceof Error ? cause.message : t.genericError)
    } finally {
      if (predictionControllerRef.current === controller) {
        predictionControllerRef.current = null
        setLoading(false)
      }
    }
  }

  function clearImage() {
    cancelPendingPrediction()
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setPreviewUrl(null)
    setFile(null)
    setPrediction(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (cameraInputRef.current) cameraInputRef.current.value = ''
  }

  const healthLabel =
    health === 'ready'
      ? t.apiReady
      : health === 'degraded'
        ? t.apiDegraded
        : health === 'offline'
          ? t.apiOffline
          : t.apiChecking

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="KrishiMitra AI home">
          <span className="brand-mark"><Sprout size={24} strokeWidth={1.9} /></span>
          <span className="brand-name">KrishiMitra<span>AI</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#workspace">{t.navOverview}</a>
          <a className="nav-link" href="#voice-mitra">Voice Mitra</a>
          <a className="nav-link" href="#how-it-works">{t.navHow}</a>
        </nav>
        <div className="header-actions">
          <div className={`service-status status-${health}`} role="status">
            {health === 'ready' ? <Wifi size={15} /> : <WifiOff size={15} />}
            <span>{healthLabel}</span>
          </div>
          <label className="language-picker">
            <span className="sr-only">{t.language}</span>
            <select
              aria-label={t.language}
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
            >
              <option value="en">English</option>
              <option value="te">తెలుగు</option>
              <option value="hi">हिन्दी</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" />{t.badge}</div>
            <h1>{t.heroTitle}</h1>
            <p className="hero-description">{t.heroBody}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#workspace">
                {t.heroAction}<ArrowRight size={17} />
              </a>
              <span className="hero-note"><ShieldCheck size={17} />{t.heroNote}</span>
            </div>
            <div className="hero-proof">
              <span className="proof-icon"><ScanLine size={17} /></span>
              <span><strong>{t.inputFact}</strong><small>{t.inputFactDetail}</small></span>
              <span className="proof-divider" />
              <span className="proof-icon"><Leaf size={17} /></span>
              <span><strong>{t.leafFact}</strong><small>{t.leafFactDetail}</small></span>
            </div>
          </div>
          <HeroPlant t={t} />
        </section>

        <section id="workspace" className="workspace-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">{t.workspaceEyebrow}</span>
              <h2>{t.workspaceTitle}</h2>
              <p>{t.workspaceBody}</p>
            </div>
            <span className="model-pill"><Sparkles size={15} /> {t.modelPill}</span>
          </div>

          <div className="workspace-grid">
            <section className="upload-card panel-card" aria-labelledby="upload-title">
              <div className="card-title-row">
                <span className="card-icon"><ImageIcon size={19} /></span>
                <div>
                  <h3 id="upload-title">{t.uploadHeading}</h3>
                  <span className="card-subtitle">{t.uploadHint}</span>
                </div>
                <span className="step-count">01</span>
              </div>

              <div
                className={`drop-zone${dragging ? ' is-dragging' : ''}${file ? ' has-file' : ''}`}
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  className="sr-only"
                  type="file"
                  accept="image/*"
                  onChange={handleInputChange}
                  aria-label={t.browse}
                />
                <input
                  ref={cameraInputRef}
                  className="sr-only"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleInputChange}
                  aria-label={t.camera}
                />
                {previewUrl ? (
                  <div className="preview-row">
                    <img className="leaf-preview" src={previewUrl} alt={t.selected} />
                    <div className="preview-details">
                      <span className="preview-label">{t.selected}</span>
                      <strong title={file?.name}>{file?.name}</strong>
                      <span>{file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : ''}</span>
                    </div>
                    <button
                      className="icon-button remove-button"
                      type="button"
                      onClick={clearImage}
                      aria-label={t.removeImage}
                      title={t.removeImage}
                    >
                      <X size={17} />
                    </button>
                  </div>
                ) : (
                  <div className="drop-content">
                    <div className="upload-symbol"><CloudUpload size={27} strokeWidth={1.7} /></div>
                    <h4>{t.dropTitle}</h4>
                    <p>{t.dropBody}</p>
                    <button
                      className="button button-outline"
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImageIcon size={16} />{t.browse}
                    </button>
                    <span className="file-note">{t.fileNote}</span>
                  </div>
                )}
              </div>

              <div className="upload-actions">
                <button
                  className="button button-camera"
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera size={17} />{t.camera}
                </button>
                <button
                  className="button button-primary analyze-button"
                  type="button"
                  onClick={analyzeImage}
                  disabled={!file || loading}
                >
                  {loading ? <LoaderCircle className="spin" size={17} /> : <Sparkles size={16} />}
                  {loading ? t.analyzing : t.analyze}
                </button>
              </div>
              {error && (
                <div className="error-message" role="alert">
                  <CircleAlert size={17} />
                  <span>{error}</span>
                </div>
              )}
              <div className="upload-footnote"><ShieldCheck size={15} />{t.privacy}</div>
            </section>

            <section className="result-card panel-card" aria-labelledby="result-title" aria-live="polite">
              <div className="card-title-row result-heading-row">
                <span className="card-icon result-icon"><Sparkles size={18} /></span>
                <div>
                  <h3 id="result-title">{t.resultHeading}</h3>
                  <span className="card-subtitle">{t.resultSubheading}</span>
                </div>
                {prediction && (
                  <span className={`result-state ${prediction.status}`}>
                    {prediction.status === 'confident' ? <Check size={13} /> : <CircleAlert size={13} />}
                    {prediction.status === 'confident' ? t.confident : t.uncertain}
                  </span>
                )}
              </div>

              {loading ? (
                <div className="result-empty loading-state">
                  <span className="loading-mark"><LoaderCircle className="spin" size={24} /></span>
                  <h4>{t.analyzing}</h4>
                  <p>{t.loadingDetail}</p>
                </div>
              ) : prediction ? (
                <div className="prediction-content">
                  <div className={`prediction-highlight${prediction.status === 'uncertain' ? ' is-uncertain' : ''}`}>
                    <span className="prediction-label">{prediction.crop ? displayLabel(prediction.crop) : 'KrishiMitra AI'}</span>
                    <strong>
                      {prediction.predicted_disease
                        ? displayLabel(prediction.predicted_disease)
                        : t.uncertain}
                    </strong>
                    <div className="confidence-line">
                      <span>{t.confidence}</span>
                      <strong>{prediction.confidence.toFixed(2)}%</strong>
                    </div>
                    <div className="confidence-track">
                      <span style={{ width: `${prediction.confidence}%` }} />
                    </div>
                  </div>
                  <div className="top-predictions">
                    <div className="top-predictions-title">
                      <span>{t.topThree}</span><span>TOP 3</span>
                    </div>
                    {prediction.top_3_predictions.map((item, index) => (
                      <div className="prediction-row" key={`${item.label}-${index}`}>
                        <span className={`prediction-rank${index === 0 ? ' first' : ''}`}>
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div className="prediction-info">
                          <strong>{displayLabel(item.label)}</strong>
                          <span className="prediction-bar"><i style={{ width: `${item.confidence}%` }} /></span>
                        </div>
                        <span className="prediction-score">{item.confidence.toFixed(2)}%</span>
                      </div>
                    ))}
                  </div>
                  <p className="result-disclaimer"><CircleAlert size={14} />{t.threshold}</p>
                  <section className="crop-advisory" aria-labelledby="advisory-title">
                    <div className="advisory-heading">
                      <div>
                        <h4 id="advisory-title">{t.advisoryTitle}</h4>
                        <span>{t.advisorySubtitle}</span>
                      </div>
                      {advisory && (
                        <span className={`advisory-status ${advisory.status}`}>
                          {advisory.status === 'verified'
                            ? t.advisoryVerified
                            : advisory.status === 'general'
                              ? t.advisoryGeneral
                              : advisory.status === 'limited'
                                ? t.advisoryLimited
                                : advisory.status === 'uncertain'
                                  ? t.advisoryUncertain
                                  : t.advisoryUnknown}
                        </span>
                      )}
                    </div>
                    {advisoryLoading && (
                      <p className="advisory-loading" role="status">{t.advisoryLoading}</p>
                    )}
                    {advisoryError && (
                      <p className="advisory-error" role="alert">{advisoryError}</p>
                    )}
                    {advisory && (
                      <>
                        <p className={`advisory-summary ${advisory.status}`}>
                          {advisory.summary}
                        </p>
                        <AdvisorySection
                          title={t.advisorySymptoms}
                          items={advisory.symptoms}
                          sources={advisory.sources}
                          t={t}
                        />
                        <AdvisorySection
                          title={t.advisoryCauses}
                          items={advisory.possible_causes}
                          sources={advisory.sources}
                          t={t}
                        />
                        <AdvisorySection
                          title={t.advisoryPrevention}
                          items={advisory.preventive_measures}
                          sources={advisory.sources}
                          t={t}
                        />
                        <AdvisorySection
                          title={t.advisoryNextSteps}
                          items={advisory.safe_next_steps}
                          sources={advisory.sources}
                          t={t}
                        />
                        {advisory.sources.length > 0 && (
                          <div className="advisory-sources">
                            <h5>{t.advisorySources}</h5>
                            <ul>
                              {advisory.sources.map((source) => (
                                <li key={source.source_id}>
                                  <a href={source.url} target="_blank" rel="noreferrer">
                                    {source.title}
                                  </a>
                                  <span>{source.organization}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <p className="advisory-disclaimer">
                          <CircleAlert size={13} />{advisory.disclaimer}
                        </p>
                      </>
                    )}
                  </section>
                </div>
              ) : (
                <div className="result-empty">
                  <div className="empty-art">
                    <span className="empty-ring ring-a" />
                    <span className="empty-ring ring-b" />
                    <span className="empty-leaf"><Leaf size={29} strokeWidth={1.5} /></span>
                    <span className="empty-spark"><Sparkles size={15} /></span>
                  </div>
                  <h4>{t.waitingTitle}</h4>
                  <p>{t.waitingBody}</p>
                  <span className="empty-status"><span />{t.waitingStatus}</span>
                </div>
              )}
              <div className="result-bottom">
                <span><ShieldCheck size={15} />{t.treatmentNote}</span>
                <span className="result-bottom-mark">KM · AI</span>
              </div>
            </section>
          </div>
        </section>

        <VoiceMitra language={language} apiBase={API_BASE} />

        <section id="how-it-works" className="steps-section">
          <div className="steps-heading">
            <span className="section-kicker">{t.stepsEyebrow}</span>
            <h2>{t.stepsTitle}</h2>
          </div>
          <div className="steps-grid">
            <article className="step-card">
              <span className="step-icon"><ImageIcon size={19} /></span>
              <span className="step-number">{t.photoTag}</span>
              <h3>{t.stepOne}</h3>
              <p>{t.stepOneBody}</p>
            </article>
            <span className="step-connector"><ArrowRight size={16} /></span>
            <article className="step-card">
              <span className="step-icon"><ScanLine size={19} /></span>
              <span className="step-number">{t.analyzeTag}</span>
              <h3>{t.stepTwo}</h3>
              <p>{t.stepTwoBody}</p>
            </article>
            <span className="step-connector"><ArrowRight size={16} /></span>
            <article className="step-card">
              <span className="step-icon"><Leaf size={19} /></span>
              <span className="step-number">{t.reviewTag}</span>
              <h3>{t.stepThree}</h3>
              <p>{t.stepThreeBody}</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#top"><Sprout size={18} />KrishiMitra AI</a>
        <span>{t.footer}</span>
        <a className="back-top" href="#top">{t.backToTop} <ArrowDown size={14} /></a>
      </footer>
    </div>
  )
}

export default App
