import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import VoiceMitra from './VoiceMitra'

const voiceResponse = {
  status: 'answered',
  language: 'en',
  message: 'Here is curated crop information.',
  matched_label: 'Tomato___Late_blight',
  suggestions: [],
  advisory: {
    label: 'Tomato___Late_blight',
    crop: 'Tomato',
    disease: 'Late blight',
    language: 'en',
    status: 'verified',
    summary: 'A photo classifier cannot confirm the disease.',
    disclaimer: 'Informational only, not a diagnosis.',
    symptoms: [
      {
        text: 'Water-soaked patches may appear.',
        evidence_level: 'verified_agricultural_guidance',
        source_ids: ['late-blight-source'],
      },
    ],
    possible_causes: [],
    preventive_measures: [],
    safe_next_steps: [],
    sources: [
      {
        source_id: 'late-blight-source',
        title: 'Tomato Late Blight',
        organization: 'Agricultural Extension',
        url: 'https://example.test/late-blight',
      },
    ],
  },
}

type MockResponse = Pick<Response, 'ok' | 'json'>
type FetchMock = (input: RequestInfo | URL, init?: RequestInit) => Promise<MockResponse>
type RecognitionInstance = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

const fetchMock = vi.fn<FetchMock>()
let recognitionInstance: RecognitionInstance | null = null
const recognitionDescriptor = Object.getOwnPropertyDescriptor(window, 'SpeechRecognition')
const webkitRecognitionDescriptor = Object.getOwnPropertyDescriptor(
  window,
  'webkitSpeechRecognition',
)
const synthesisDescriptor = Object.getOwnPropertyDescriptor(window, 'speechSynthesis')
const utteranceDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  'SpeechSynthesisUtterance',
)

function installRecognitionMock() {
  class MockRecognition implements RecognitionInstance {
    lang = ''
    interimResults = false
    continuous = false
    onresult: RecognitionInstance['onresult'] = null
    onerror: RecognitionInstance['onerror'] = null
    onend: RecognitionInstance['onend'] = null

    constructor() {
      recognitionInstance = new Proxy(this, {})
    }

    start() {}
    stop() {
      this.onend?.()
    }
    abort() {
      this.onend?.()
    }
  }
  Object.defineProperty(window, 'SpeechRecognition', {
    configurable: true,
    value: MockRecognition,
  })
}

function setAnswerResponse() {
  fetchMock.mockResolvedValue({
    ok: true,
    json: vi.fn().mockResolvedValue(voiceResponse),
  })
}

function restoreProperty(
  target: object,
  key: PropertyKey,
  descriptor: PropertyDescriptor | undefined,
) {
  if (descriptor) {
    Object.defineProperty(target, key, descriptor)
  } else {
    Reflect.deleteProperty(target, key)
  }
}

describe('Voice Mitra', () => {
  beforeEach(() => {
    recognitionInstance = null
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    restoreProperty(window, 'SpeechRecognition', undefined)
    restoreProperty(window, 'webkitSpeechRecognition', undefined)
    restoreProperty(window, 'speechSynthesis', undefined)
    restoreProperty(globalThis, 'SpeechSynthesisUtterance', undefined)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    fetchMock.mockReset()
    recognitionInstance = null
    restoreProperty(window, 'SpeechRecognition', recognitionDescriptor)
    restoreProperty(window, 'webkitSpeechRecognition', webkitRecognitionDescriptor)
    restoreProperty(window, 'speechSynthesis', synthesisDescriptor)
    restoreProperty(globalThis, 'SpeechSynthesisUtterance', utteranceDescriptor)
  })

  it('keeps the typed question fallback available without speech recognition', async () => {
    setAnswerResponse()
    render(<VoiceMitra language="en" apiBase="/api" />)

    expect(screen.getByText(/Speech recognition is not available/)).not.toBeNull()
    fireEvent.change(screen.getByLabelText('Ask about a supported crop disease'), {
      target: { value: 'What are the symptoms of late blight?' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Ask Crop Doctor' }))

    expect(await screen.findByText('Water-soaked patches may appear.')).not.toBeNull()
    const [url, options] = fetchMock.mock.calls[0]
    expect(String(url)).toBe('/api/voice/ask')
    expect(JSON.parse(String(options?.body))).toEqual({
      question: 'What are the symptoms of late blight?',
      language: 'en',
    })
  })

  it('fetches the existing answer again in the newly selected language', async () => {
    setAnswerResponse()
    const { rerender } = render(<VoiceMitra language="en" apiBase="/api" />)
    fireEvent.change(screen.getByLabelText('Ask about a supported crop disease'), {
      target: { value: 'What are the symptoms of late blight?' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Ask Crop Doctor' }))
    expect(await screen.findByText('Water-soaked patches may appear.')).not.toBeNull()

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: vi.fn().mockResolvedValue({
        ...voiceResponse,
        language: 'te',
        message: 'వ్యాధి గురించి కూర్చిన సమాచారం.',
        advisory: {
          ...voiceResponse.advisory,
          language: 'te',
          disease: 'లేట్ బ్లైట్',
          symptoms: [
            {
              text: 'ఆకులపై నీటితో తడిసిన మచ్చలు కనిపించవచ్చు.',
              evidence_level: 'verified_agricultural_guidance',
              source_ids: ['late-blight-source'],
            },
          ],
        },
      }),
    })
    rerender(<VoiceMitra language="te" apiBase="/api" />)

    expect(await screen.findByText('ఆకులపై నీటితో తడిసిన మచ్చలు కనిపించవచ్చు.')).not.toBeNull()
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
      question: 'What are the symptoms of late blight?',
      language: 'te',
    })
  })

  it('sets the selected locale and submits the reviewed speech transcript', async () => {
    installRecognitionMock()
    setAnswerResponse()
    render(<VoiceMitra language="te" apiBase="/api" />)
    fireEvent.click(screen.getByRole('button', { name: 'ప్రశ్నను మాట్లాడండి' }))

    expect(recognitionInstance?.lang).toBe('te-IN')
    const results: ArrayLike<ArrayLike<{ transcript: string }>> = {
      0: { 0: { transcript: 'ఎర్లీ బ్లైట్ లక్షణాలు' }, length: 1 },
      length: 1,
    }
    act(() => recognitionInstance?.onresult?.({ results }))
    expect((screen.getByLabelText('మద్దతు గల పంట వ్యాధి గురించి అడగండి') as HTMLTextAreaElement).value)
      .toBe('ఎర్లీ బ్లైట్ లక్షణాలు')
    fireEvent.click(screen.getByRole('button', { name: 'పంట వైద్యుని అడగండి' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      question: 'ఎర్లీ బ్లైట్ లక్షణాలు',
      language: 'te',
    })
  })

  it('shows a clear fallback when microphone permission is denied', () => {
    installRecognitionMock()
    render(<VoiceMitra language="en" apiBase="/api" />)
    fireEvent.click(screen.getByRole('button', { name: 'Speak question' }))
    act(() => recognitionInstance?.onerror?.({ error: 'not-allowed' }))

    expect(screen.getByRole('alert').textContent).toContain('Microphone access was denied')
    expect(screen.getByLabelText('Ask about a supported crop disease')).not.toBeNull()
  })

  it('reads the curated response aloud in the selected language', async () => {
    class MockUtterance {
      lang = ''
      onend: (() => void) | null = null
      onerror: (() => void) | null = null
      text: string

      constructor(text: string) {
        this.text = text
      }
    }
    const speak = vi.fn()
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: MockUtterance,
    })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { cancel: vi.fn(), speak },
    })
    setAnswerResponse()
    render(<VoiceMitra language="hi" apiBase="/api" />)
    fireEvent.change(screen.getByLabelText('उपलब्ध फसल रोग के बारे में पूछें'), {
      target: { value: 'लेट ब्लाइट' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'फसल डॉक्टर से पूछें' }))
    await screen.findByText('Water-soaked patches may appear.')
    fireEvent.click(screen.getByRole('button', { name: 'जवाब सुनें' }))

    expect(speak).toHaveBeenCalledTimes(1)
    expect(speak.mock.calls[0][0]).toMatchObject({ lang: 'hi-IN' })
    expect(speak.mock.calls[0][0].text).toContain('A photo classifier cannot confirm the disease.')
  })
})
