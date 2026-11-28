import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  LoaderCircle,
  Mic,
  MicOff,
  Send,
  Volume2,
  X,
} from 'lucide-react'
import './VoiceMitra.css'

type Language = 'en' | 'te' | 'hi'
type VoiceStatus = 'answered' | 'clarify' | 'not_supported'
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

type VoiceAdvisory = {
  crop: string | null
  disease: string | null
  status: AdvisoryStatus
  summary: string
  disclaimer: string
  symptoms: AdvisoryItem[]
  possible_causes: AdvisoryItem[]
  preventive_measures: AdvisoryItem[]
  safe_next_steps: AdvisoryItem[]
  sources: AdvisorySource[]
}

type VoiceAnswer = {
  status: VoiceStatus
  message: string
  suggestions: string[]
  advisory: VoiceAdvisory | null
}

type SpeechRecognitionResult = ArrayLike<{ transcript: string }>
type SpeechRecognitionLike = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: { results: ArrayLike<SpeechRecognitionResult> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike
type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor
  webkitSpeechRecognition?: SpeechRecognitionConstructor
}

type VoiceTranslations = {
  title: string
  description: string
  questionLabel: string
  placeholder: string
  record: string
  stopRecording: string
  ask: string
  asking: string
  listening: string
  micUnavailable: string
  permissionDenied: string
  noSpeech: string
  recognitionError: string
  privacy: string
  responseTitle: string
  readAloud: string
  stopSpeaking: string
  speechUnavailable: string
  answer: string
  clarify: string
  notSupported: string
  symptoms: string
  causes: string
  prevention: string
  nextSteps: string
  sources: string
  verified: string
  general: string
  limited: string
  verifiedEvidence: string
  generalEvidence: string
  disclaimer: string
  emptyQuestion: string
  requestError: string
}

const translations: Record<Language, VoiceTranslations> = {
  en: {
    title: 'Voice Mitra',
    description: 'Ask by voice or type. Answers use only the curated Crop Doctor guidance.',
    questionLabel: 'Ask about a supported crop disease',
    placeholder: 'For example: What are the symptoms of tomato late blight?',
    record: 'Speak question',
    stopRecording: 'Stop listening',
    ask: 'Ask Crop Doctor',
    asking: 'Checking crop guidance…',
    listening: 'Listening…',
    micUnavailable: 'Speech recognition is not available in this browser. You can type your question instead.',
    permissionDenied: 'Microphone access was denied. Check browser permissions or type your question.',
    noSpeech: 'No speech was detected. Try again or type your question.',
    recognitionError: 'Speech recognition could not start. Type your question instead.',
    privacy: 'Your browser may process microphone audio using its speech service. Only the resulting question text is sent to KrishiMitra AI.',
    responseTitle: 'Crop Doctor response',
    readAloud: 'Read answer aloud',
    stopSpeaking: 'Stop speaking',
    speechUnavailable: 'Text-to-speech is not available in this browser.',
    answer: 'Curated information',
    clarify: 'Please clarify',
    notSupported: 'Supported topics',
    symptoms: 'Visible symptoms',
    causes: 'Possible causes',
    prevention: 'Preventive measures',
    nextSteps: 'Safe next steps',
    sources: 'Agricultural references',
    verified: 'Source-backed',
    general: 'General information',
    limited: 'Details under review',
    verifiedEvidence: 'Verified agricultural guidance',
    generalEvidence: 'General information',
    disclaimer: 'Informational only; this is not a diagnosis.',
    emptyQuestion: 'Enter a question first.',
    requestError: 'Your question could not be answered right now. Please try again.',
  },
  te: {
    title: 'వాయిస్ మిత్ర',
    description: 'మాట్లాడండి లేదా టైప్ చేయండి. సమాధానాలు కూర్చిన పంట వైద్యుని సమాచారాన్నే ఉపయోగిస్తాయి.',
    questionLabel: 'మద్దతు గల పంట వ్యాధి గురించి అడగండి',
    placeholder: 'ఉదాహరణ: టమాటాలో లేట్ బ్లైట్ లక్షణాలు ఏమిటి?',
    record: 'ప్రశ్నను మాట్లాడండి',
    stopRecording: 'వినడం ఆపండి',
    ask: 'పంట వైద్యుని అడగండి',
    asking: 'పంట మార్గదర్శకాన్ని చూస్తున్నాం…',
    listening: 'వింటున్నాం…',
    micUnavailable: 'ఈ బ్రౌజర్‌లో మాట గుర్తింపు అందుబాటులో లేదు. మీ ప్రశ్నను టైప్ చేయవచ్చు.',
    permissionDenied: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. బ్రౌజర్ అనుమతులను చూడండి లేదా ప్రశ్నను టైప్ చేయండి.',
    noSpeech: 'మాట వినిపించలేదు. మళ్లీ ప్రయత్నించండి లేదా ప్రశ్నను టైప్ చేయండి.',
    recognitionError: 'మాట గుర్తింపును ప్రారంభించలేకపోయాం. ప్రశ్నను టైప్ చేయండి.',
    privacy: 'బ్రౌజర్ తన మాట సేవతో మైక్రోఫోన్ ఆడియోను ప్రాసెస్ చేయవచ్చు. ఫలితంగా వచ్చిన ప్రశ్న వచనం మాత్రమే KrishiMitra AIకి పంపబడుతుంది.',
    responseTitle: 'పంట వైద్యుని సమాధానం',
    readAloud: 'సమాధానాన్ని వినండి',
    stopSpeaking: 'మాట్లాడటం ఆపండి',
    speechUnavailable: 'ఈ బ్రౌజర్‌లో వచనాన్ని మాటగా చదివే సదుపాయం లేదు.',
    answer: 'కూర్చిన సమాచారం',
    clarify: 'దయచేసి స్పష్టం చేయండి',
    notSupported: 'మద్దతు గల అంశాలు',
    symptoms: 'కనిపించే లక్షణాలు',
    causes: 'సాధ్యమైన కారణాలు',
    prevention: 'నివారణ చర్యలు',
    nextSteps: 'సురక్షిత తదుపరి చర్యలు',
    sources: 'వ్యవసాయ ఆధారాలు',
    verified: 'మూలాధారంతో',
    general: 'సాధారణ సమాచారం',
    limited: 'వివరాలు సమీక్షలో ఉన్నాయి',
    verifiedEvidence: 'ధృవీకరించిన వ్యవసాయ మార్గదర్శకం',
    generalEvidence: 'సాధారణ సమాచారం',
    disclaimer: 'సమాచారం కోసం మాత్రమే; ఇది వ్యాధి నిర్ధారణ కాదు.',
    emptyQuestion: 'ముందుగా ప్రశ్నను నమోదు చేయండి.',
    requestError: 'ప్రస్తుతం మీ ప్రశ్నకు సమాధానం ఇవ్వలేకపోయాం. మళ్లీ ప్రయత్నించండి.',
  },
  hi: {
    title: 'वॉइस मित्र',
    description: 'बोलकर पूछें या टाइप करें। जवाब केवल संकलित फसल डॉक्टर जानकारी पर आधारित हैं।',
    questionLabel: 'उपलब्ध फसल रोग के बारे में पूछें',
    placeholder: 'उदाहरण: टमाटर में लेट ब्लाइट के लक्षण क्या हैं?',
    record: 'बोलकर पूछें',
    stopRecording: 'सुनना बंद करें',
    ask: 'फसल डॉक्टर से पूछें',
    asking: 'फसल संबंधी जानकारी देखी जा रही है…',
    listening: 'सुन रहे हैं…',
    micUnavailable: 'इस ब्राउज़र में वाक् पहचान उपलब्ध नहीं है। आप अपना सवाल टाइप कर सकते हैं।',
    permissionDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र अनुमति जाँचें या सवाल टाइप करें।',
    noSpeech: 'कोई आवाज़ नहीं मिली। फिर कोशिश करें या सवाल टाइप करें।',
    recognitionError: 'वाक् पहचान शुरू नहीं हो सकी। अपना सवाल टाइप करें।',
    privacy: 'आपका ब्राउज़र माइक्रोफ़ोन ऑडियो को अपनी वाक् सेवा से संसाधित कर सकता है। केवल सवाल का पाठ KrishiMitra AI को भेजा जाता है।',
    responseTitle: 'फसल डॉक्टर का जवाब',
    readAloud: 'जवाब सुनें',
    stopSpeaking: 'बोलना बंद करें',
    speechUnavailable: 'इस ब्राउज़र में पाठ को आवाज़ में पढ़ने की सुविधा उपलब्ध नहीं है।',
    answer: 'संकलित जानकारी',
    clarify: 'कृपया स्पष्ट करें',
    notSupported: 'उपलब्ध विषय',
    symptoms: 'दिखने वाले लक्षण',
    causes: 'संभावित कारण',
    prevention: 'बचाव के उपाय',
    nextSteps: 'सुरक्षित अगले कदम',
    sources: 'कृषि संदर्भ',
    verified: 'स्रोत-आधारित',
    general: 'सामान्य जानकारी',
    limited: 'विवरण की समीक्षा जारी',
    verifiedEvidence: 'सत्यापित कृषि मार्गदर्शन',
    generalEvidence: 'सामान्य जानकारी',
    disclaimer: 'केवल जानकारी के लिए; यह निदान नहीं है।',
    emptyQuestion: 'पहले अपना सवाल लिखें।',
    requestError: 'अभी आपके सवाल का जवाब नहीं मिल सका। कृपया फिर कोशिश करें।',
  },
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseItems(value: unknown): AdvisoryItem[] {
  if (!Array.isArray(value)) throw new Error('Invalid advisory items.')
  return value.map((item) => {
    if (
      !isRecord(item) ||
      typeof item.text !== 'string' ||
      (item.evidence_level !== 'verified_agricultural_guidance' &&
        item.evidence_level !== 'general_information') ||
      !Array.isArray(item.source_ids) ||
      !item.source_ids.every((sourceId) => typeof sourceId === 'string')
    ) {
      throw new Error('Invalid advisory item.')
    }
    return {
      text: item.text,
      evidence_level: item.evidence_level,
      source_ids: item.source_ids,
    }
  })
}

function parseAdvisory(value: unknown): VoiceAdvisory {
  if (
    !isRecord(value) ||
    (value.status !== 'verified' &&
      value.status !== 'general' &&
      value.status !== 'limited' &&
      value.status !== 'uncertain' &&
      value.status !== 'unknown') ||
    (value.crop !== null && typeof value.crop !== 'string') ||
    (value.disease !== null && typeof value.disease !== 'string') ||
    typeof value.summary !== 'string' ||
    typeof value.disclaimer !== 'string' ||
    !Array.isArray(value.sources)
  ) {
    throw new Error('Invalid advisory response.')
  }
  const sources = value.sources.map((source): AdvisorySource => {
    if (
      !isRecord(source) ||
      typeof source.source_id !== 'string' ||
      typeof source.title !== 'string' ||
      typeof source.organization !== 'string' ||
      typeof source.url !== 'string'
    ) {
      throw new Error('Invalid advisory source.')
    }
    return {
      source_id: source.source_id,
      title: source.title,
      organization: source.organization,
      url: source.url,
    }
  })
  return {
    crop: value.crop,
    disease: value.disease,
    status: value.status,
    summary: value.summary,
    disclaimer: value.disclaimer,
    symptoms: parseItems(value.symptoms),
    possible_causes: parseItems(value.possible_causes),
    preventive_measures: parseItems(value.preventive_measures),
    safe_next_steps: parseItems(value.safe_next_steps),
    sources,
  }
}

function parseVoiceAnswer(value: unknown): VoiceAnswer {
  if (
    !isRecord(value) ||
    (value.status !== 'answered' &&
      value.status !== 'clarify' &&
      value.status !== 'not_supported') ||
    typeof value.message !== 'string' ||
    !Array.isArray(value.suggestions) ||
    !value.suggestions.every((suggestion) => typeof suggestion === 'string') ||
    (value.advisory !== null && !isRecord(value.advisory))
  ) {
    throw new Error('Invalid voice response.')
  }
  return {
    status: value.status,
    message: value.message,
    suggestions: value.suggestions,
    advisory: value.advisory === null ? null : parseAdvisory(value.advisory),
  }
}

async function requestVoiceAnswer(
  apiBase: string,
  question: string,
  language: Language,
  signal: AbortSignal,
): Promise<VoiceAnswer> {
  const response = await fetch(`${apiBase}/voice/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, language }),
    signal,
  })
  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new Error(translations[language].requestError)
  }
  if (!response.ok) throw new Error(translations[language].requestError)
  return parseVoiceAnswer(payload)
}

function localeFor(language: Language): string {
  if (language === 'te') return 'te-IN'
  if (language === 'hi') return 'hi-IN'
  return 'en-IN'
}

function getRecognitionConstructor(): SpeechRecognitionConstructor | undefined {
  const speechWindow = window as SpeechWindow
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition
}

function getSpeechSynthesis(): SpeechSynthesis | null {
  if (
    typeof window === 'undefined' ||
    typeof window.speechSynthesis?.speak !== 'function'
  ) {
    return null
  }
  return window.speechSynthesis
}

function speechText(answer: VoiceAnswer): string {
  const parts = [answer.message]
  if (answer.advisory) {
    const advisory = answer.advisory
    parts.push(
      `${advisory.crop ?? ''} ${advisory.disease ?? ''}`.trim(),
      advisory.summary,
      ...advisory.symptoms.map((item) => item.text),
      ...advisory.possible_causes.map((item) => item.text),
      ...advisory.preventive_measures.map((item) => item.text),
      ...advisory.safe_next_steps.map((item) => item.text),
      advisory.disclaimer,
    )
  }
  if (answer.suggestions.length > 0) parts.push(...answer.suggestions)
  return parts.filter(Boolean).join('. ')
}

function SpeechControls({
  answer,
  language,
  t,
  onError,
}: {
  answer: VoiceAnswer
  language: Language
  t: VoiceTranslations
  onError: (message: string) => void
}) {
  const [speaking, setSpeaking] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => () => {
    const utterance = utteranceRef.current
    if (utterance) {
      utterance.onend = null
      utterance.onerror = null
    }
    getSpeechSynthesis()?.cancel()
  }, [])

  function readAnswer() {
    const synthesis = getSpeechSynthesis()
    if (!synthesis) {
      onError(t.speechUnavailable)
      return
    }
    const previousUtterance = utteranceRef.current
    if (previousUtterance) {
      previousUtterance.onend = null
      previousUtterance.onerror = null
    }
    synthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(speechText(answer))
    utterance.lang = localeFor(language)
    utterance.onend = () => {
      utteranceRef.current = null
      setSpeaking(false)
    }
    utterance.onerror = () => {
      utteranceRef.current = null
      setSpeaking(false)
      onError(t.speechUnavailable)
    }
    utteranceRef.current = utterance
    setSpeaking(true)
    synthesis.speak(utterance)
  }

  function stopSpeaking() {
    const utterance = utteranceRef.current
    if (utterance) {
      utterance.onend = null
      utterance.onerror = null
      utteranceRef.current = null
    }
    getSpeechSynthesis()?.cancel()
    setSpeaking(false)
  }

  return (
    <button
      className="voice-icon-action"
      type="button"
      onClick={speaking ? stopSpeaking : readAnswer}
      aria-label={speaking ? t.stopSpeaking : t.readAloud}
      title={speaking ? t.stopSpeaking : t.readAloud}
    >
      {speaking ? <X size={17} /> : <Volume2 size={17} />}
      <span>{speaking ? t.stopSpeaking : t.readAloud}</span>
    </button>
  )
}

function AdvisoryList({
  title,
  items,
  sources,
  t,
}: {
  title: string
  items: AdvisoryItem[]
  sources: AdvisorySource[]
  t: VoiceTranslations
}) {
  if (items.length === 0) return null
  return (
    <section className="voice-advisory-list">
      <h5>{title}</h5>
      <ul>
        {items.map((item, index) => (
          <li key={`${title}-${index}`}>
            <span className="voice-evidence">
              {item.evidence_level === 'verified_agricultural_guidance'
                ? t.verifiedEvidence
                : t.generalEvidence}
            </span>
            <p>{item.text}</p>
            {item.source_ids.map((sourceId) => {
              const source = sources.find((candidate) => candidate.source_id === sourceId)
              return source ? (
                <a
                  className="voice-inline-source"
                  href={source.url}
                  key={sourceId}
                  rel="noreferrer"
                  target="_blank"
                >
                  {source.organization}
                </a>
              ) : null
            })}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function VoiceMitra({
  language,
  apiBase,
}: {
  language: Language
  apiBase: string
}) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<VoiceAnswer | null>(null)
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const requestRef = useRef<AbortController | null>(null)
  const previousLanguageRef = useRef(language)
  const submittedQuestionRef = useRef<string | null>(null)
  const t = translations[language]
  const RecognitionConstructor =
    typeof window === 'undefined' ? undefined : getRecognitionConstructor()
  const canSpeak = Boolean(
    getSpeechSynthesis() && typeof SpeechSynthesisUtterance !== 'undefined',
  )

  useEffect(() => () => {
    requestRef.current?.abort()
    const recognition = recognitionRef.current
    if (recognition) {
      recognition.onresult = null
      recognition.onerror = null
      recognition.onend = null
      recognition.abort()
    }
    getSpeechSynthesis()?.cancel()
  }, [])

  useEffect(() => {
    recognitionRef.current?.abort()
    if (previousLanguageRef.current === language) return
    previousLanguageRef.current = language
    const submittedQuestion = submittedQuestionRef.current
    if (!submittedQuestion) return

    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError(null)
    setAnswer(null)
    requestVoiceAnswer(apiBase, submittedQuestion, language, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setAnswer(result)
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        setError(cause instanceof Error ? cause.message : t.requestError)
      })
      .finally(() => {
        if (requestRef.current === controller) {
          requestRef.current = null
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [apiBase, language, t.requestError])

  function startListening() {
    if (!RecognitionConstructor) {
      setError(t.micUnavailable)
      return
    }
    setError(null)
    const recognition = new RecognitionConstructor()
    recognition.lang = localeFor(language)
    recognition.interimResults = false
    recognition.continuous = false
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? '')
        .join(' ')
        .trim()
      if (transcript) setQuestion((current) => [current.trim(), transcript].filter(Boolean).join(' '))
    }
    recognition.onerror = (event) => {
      setListening(false)
      setError(
        event.error === 'not-allowed' || event.error === 'service-not-allowed'
          ? t.permissionDenied
          : event.error === 'no-speech'
            ? t.noSpeech
            : t.recognitionError,
      )
    }
    recognition.onend = () => {
      recognitionRef.current = null
      setListening(false)
    }
    recognitionRef.current = recognition
    try {
      recognition.start()
      setListening(true)
    } catch {
      recognitionRef.current = null
      setListening(false)
      setError(t.recognitionError)
    }
  }

  function stopListening() {
    recognitionRef.current?.stop()
  }

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = question.trim()
    if (!prompt) {
      setError(t.emptyQuestion)
      return
    }
    submittedQuestionRef.current = prompt
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError(null)
    setAnswer(null)
    try {
      const result = await requestVoiceAnswer(
        apiBase,
        prompt,
        language,
        controller.signal,
      )
      if (!controller.signal.aborted) setAnswer(result)
    } catch (cause) {
      if (controller.signal.aborted) return
      setError(cause instanceof Error ? cause.message : t.requestError)
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null
        setLoading(false)
      }
    }
  }

  const statusText =
    answer?.status === 'answered'
      ? t.answer
      : answer?.status === 'clarify'
        ? t.clarify
        : t.notSupported
  const advisoryStatus = answer?.advisory?.status
  const advisoryStatusText =
    advisoryStatus === 'verified'
      ? t.verified
      : advisoryStatus === 'general'
        ? t.general
        : advisoryStatus === 'limited'
          ? t.limited
          : null

  return (
    <section id="voice-mitra" className="voice-section" aria-labelledby="voice-title">
      <div className="voice-heading">
        <span className="section-kicker">KRISHIMITRA · VOICE</span>
        <h2 id="voice-title">{t.title}</h2>
        <p>{t.description}</p>
      </div>
      <div className={`voice-card${error || answer || loading ? ' has-response' : ''}`}>
        <form className="voice-form" onSubmit={submitQuestion}>
          <label htmlFor="voice-question">{t.questionLabel}</label>
          <textarea
            id="voice-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={t.placeholder}
            maxLength={500}
            rows={3}
          />
          <div className="voice-actions">
            {RecognitionConstructor ? (
              <button
                className={`button button-outline voice-record${listening ? ' is-listening' : ''}`}
                type="button"
                onClick={listening ? stopListening : startListening}
                aria-label={listening ? t.stopRecording : t.record}
              >
                {listening ? <MicOff size={17} /> : <Mic size={17} />}
                {listening ? t.stopRecording : t.record}
              </button>
            ) : (
              <span className="voice-mic-unavailable"><MicOff size={16} />{t.micUnavailable}</span>
            )}
            <button
              className="button button-primary voice-submit"
              type="submit"
              disabled={loading || !question.trim()}
            >
              {loading ? <LoaderCircle className="spin" size={17} /> : <Send size={16} />}
              {loading ? t.asking : t.ask}
            </button>
          </div>
          {listening && <p className="voice-listening" role="status">{t.listening}</p>}
          <p className="voice-privacy">{t.privacy}</p>
        </form>

        {(error || answer || loading) && (
          <div className="voice-response" aria-live="polite">
            <div className="voice-response-heading">
              <div>
                <span className="section-kicker">{t.responseTitle}</span>
                {answer && <h3>{statusText}</h3>}
              </div>
              {answer && canSpeak && (
                <div className="voice-speech-actions">
                  <SpeechControls
                    key={language}
                    answer={answer}
                    language={language}
                    t={t}
                    onError={setError}
                  />
                </div>
              )}
            </div>
            {loading && <p className="voice-loading" role="status">{t.asking}</p>}
            {error && <p className="voice-error" role="alert"><AlertCircle size={16} />{error}</p>}
            {answer && (
              <div className="voice-answer">
                <p className="voice-answer-message">{answer.message}</p>
                {answer.suggestions.length > 0 && (
                  <ul className="voice-suggestions">
                    {answer.suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}
                  </ul>
                )}
                {answer.advisory && (
                  <div className="voice-advisory">
                    <div className="voice-disease-heading">
                      <div>
                        <span>{answer.advisory.crop}</span>
                        <h4>{answer.advisory.disease}</h4>
                      </div>
                      {advisoryStatusText && (
                        <span className={`voice-status ${answer.advisory.status}`}>
                          {advisoryStatusText}
                        </span>
                      )}
                    </div>
                    <p className="voice-advisory-summary">{answer.advisory.summary}</p>
                    <AdvisoryList title={t.symptoms} items={answer.advisory.symptoms} sources={answer.advisory.sources} t={t} />
                    <AdvisoryList title={t.causes} items={answer.advisory.possible_causes} sources={answer.advisory.sources} t={t} />
                    <AdvisoryList title={t.prevention} items={answer.advisory.preventive_measures} sources={answer.advisory.sources} t={t} />
                    <AdvisoryList title={t.nextSteps} items={answer.advisory.safe_next_steps} sources={answer.advisory.sources} t={t} />
                    {answer.advisory.sources.length > 0 && (
                      <div className="voice-sources">
                        <h5>{t.sources}</h5>
                        <ul>
                          {answer.advisory.sources.map((source) => (
                            <li key={source.source_id}>
                              <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
                              <span>{source.organization}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="voice-disclaimer"><AlertCircle size={14} />{answer.advisory.disclaimer || t.disclaimer}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {!canSpeak && <p className="voice-speech-note">{t.speechUnavailable}</p>}
    </section>
  )
}
