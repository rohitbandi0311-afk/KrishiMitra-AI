import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const healthyResponse = { inference_ready: true }
const predictionResponse = {
  predicted_disease: 'Late blight',
  crop: 'Tomato',
  confidence: 91.25,
  top_3_predictions: [
    {
      label: 'Tomato___Late_blight',
      crop: 'Tomato',
      disease: 'Late blight',
      confidence: 91.25,
    },
    {
      label: 'Tomato___Early_blight',
      crop: 'Tomato',
      disease: 'Early blight',
      confidence: 7.5,
    },
    {
      label: 'Tomato___healthy',
      crop: 'Tomato',
      disease: 'healthy',
      confidence: 1.25,
    },
  ],
  status: 'confident',
}
const advisoryResponse = {
  label: 'Tomato___Late_blight',
  crop: 'Tomato',
  disease: 'Late blight',
  language: 'en',
  status: 'verified',
  summary: 'The following information is source-backed.',
  disclaimer: 'Informational only.',
  symptoms: [
    {
      text: 'Water-soaked leaf patches can occur.',
      evidence_level: 'verified_agricultural_guidance',
      source_ids: ['ncstate_late_blight'],
    },
  ],
  possible_causes: [],
  preventive_measures: [],
  safe_next_steps: [],
  sources: [
    {
      source_id: 'ncstate_late_blight',
      title: 'Tomato Late Blight',
      organization: 'NC State Extension',
      url: 'https://content.ces.ncsu.edu/tomato-late-blight',
    },
  ],
}

type MockResponse = Pick<Response, 'ok' | 'json'>
type FetchMock = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<MockResponse>

const fetchMock = vi.fn<FetchMock>()
const createObjectURLDescriptor = Object.getOwnPropertyDescriptor(
  URL,
  'createObjectURL',
)
const revokeObjectURLDescriptor = Object.getOwnPropertyDescriptor(
  URL,
  'revokeObjectURL',
)

function jsonResponse(body: unknown, status = 200): MockResponse {
  return {
    ok: status >= 200 && status < 300,
    json: vi.fn().mockResolvedValue(body),
  }
}

function selectImage(container: HTMLElement, name: string) {
  const fileInput = container.querySelector('input[type="file"]')
  if (!(fileInput instanceof HTMLInputElement)) {
    throw new Error('Image file input was not rendered.')
  }
  const image = new File(['leaf image bytes'], name, { type: 'image/jpeg' })
  fireEvent.change(fileInput, { target: { files: [image] } })
}

describe('scan flow', () => {
  beforeEach(() => {
    fetchMock.mockImplementation(async (input) => {
      if (String(input).endsWith('/health')) {
        return jsonResponse(healthyResponse)
      }
      if (String(input).endsWith('/predict')) {
        return jsonResponse(predictionResponse)
      }
      if (String(input).endsWith('/advisory')) {
        return jsonResponse(advisoryResponse)
      }
      throw new Error(`Unexpected request: ${String(input)}`)
    })
    vi.stubGlobal('fetch', fetchMock)
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn(() => 'blob:leaf-preview'),
    })
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: vi.fn(),
    })
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    fetchMock.mockReset()
    if (createObjectURLDescriptor) {
      Object.defineProperty(URL, 'createObjectURL', createObjectURLDescriptor)
    } else {
      Reflect.deleteProperty(URL, 'createObjectURL')
    }
    if (revokeObjectURLDescriptor) {
      Object.defineProperty(URL, 'revokeObjectURL', revokeObjectURLDescriptor)
    } else {
      Reflect.deleteProperty(URL, 'revokeObjectURL')
    }
  })

  it('shows a selected image and enables analysis', async () => {
    const { container } = render(<App />)
    await screen.findByText('AI service ready')

    selectImage(container, 'leaf.jpg')

    expect(screen.getByText('leaf.jpg')).not.toBeNull()
    expect(
      (screen.getByRole('button', { name: 'Analyze leaf' }) as HTMLButtonElement)
        .disabled,
    ).toBe(false)
  })

  it('clears the selected image and disables analysis', async () => {
    const { container } = render(<App />)
    await screen.findByText('AI service ready')
    selectImage(container, 'leaf.jpg')

    fireEvent.click(screen.getByRole('button', { name: 'Remove image' }))

    expect(screen.queryByText('leaf.jpg')).toBeNull()
    expect(
      (screen.getByRole('button', { name: 'Analyze leaf' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true)
  })

  it('renders the API result after a prediction completes', async () => {
    const { container } = render(<App />)
    await screen.findByText('AI service ready')
    selectImage(container, 'leaf.jpg')
    fireEvent.click(screen.getByRole('button', { name: 'Analyze leaf' }))

    expect(await screen.findByText('Late blight')).not.toBeNull()
    expect(screen.getByText('Higher confidence')).not.toBeNull()
  })

  it('renders source-backed crop guidance alongside the prediction', async () => {
    const { container } = render(<App />)
    await screen.findByText('AI service ready')
    selectImage(container, 'leaf.jpg')
    fireEvent.click(screen.getByRole('button', { name: 'Analyze leaf' }))

    expect(await screen.findByText('Water-soaked leaf patches can occur.')).not.toBeNull()
    expect(screen.getByText('Source-backed')).not.toBeNull()
    expect(screen.getByRole('link', { name: 'Tomato Late Blight' }).getAttribute('href'))
      .toBe('https://content.ces.ncsu.edu/tomato-late-blight')
    expect(screen.getAllByText('91.25%')).toHaveLength(2)
  })

  it('shows only uncertainty guidance below the confidence threshold', async () => {
    fetchMock.mockImplementation(async (input) => {
      if (String(input).endsWith('/health')) return jsonResponse(healthyResponse)
      if (String(input).endsWith('/predict')) {
        return jsonResponse({
          ...predictionResponse,
          predicted_disease: null,
          crop: null,
          confidence: 62,
          status: 'uncertain',
        })
      }
      if (String(input).endsWith('/advisory')) {
        return jsonResponse({
          ...advisoryResponse,
          label: null,
          crop: null,
          disease: null,
          status: 'uncertain',
          summary: 'The prediction is below the 70% confidence threshold. No disease-specific advisory is provided.',
          symptoms: [],
          possible_causes: [],
          preventive_measures: [],
          sources: [],
        })
      }
      throw new Error(`Unexpected request: ${String(input)}`)
    })

    const { container } = render(<App />)
    await screen.findByText('AI service ready')
    selectImage(container, 'leaf.jpg')
    fireEvent.click(screen.getByRole('button', { name: 'Analyze leaf' }))

    expect(
      await screen.findByText(
        'The prediction is below the 70% confidence threshold. No disease-specific advisory is provided.',
      ),
    ).not.toBeNull()
    expect(screen.queryByText('Common visible symptoms')).toBeNull()
    expect(screen.getByText('Top predictions')).not.toBeNull()
    expect(screen.getByText('62.00%')).not.toBeNull()
  })

  it('requests advisory content in the selected language', async () => {
    fetchMock.mockImplementation(async (input, init) => {
      if (String(input).endsWith('/health')) return jsonResponse(healthyResponse)
      if (String(input).endsWith('/predict')) return jsonResponse(predictionResponse)
      if (String(input).endsWith('/advisory')) {
        const requestBody = JSON.parse(String(init?.body)) as { language: string }
        return jsonResponse({
          ...advisoryResponse,
          language: requestBody.language,
          symptoms:
            requestBody.language === 'te'
              ? [{
                  text: 'ఆకులపై మచ్చలు ఏర్పడవచ్చు.',
                  evidence_level: 'verified_agricultural_guidance',
                  source_ids: ['ncstate_late_blight'],
                }]
              : advisoryResponse.symptoms,
        })
      }
      throw new Error(`Unexpected request: ${String(input)}`)
    })

    const { container } = render(<App />)
    await screen.findByText('AI service ready')
    selectImage(container, 'leaf.jpg')
    fireEvent.click(screen.getByRole('button', { name: 'Analyze leaf' }))
    await screen.findByText('Water-soaked leaf patches can occur.')

    const languagePicker = screen.getByRole('combobox', { name: 'Choose language' })
    fireEvent.change(languagePicker, { target: { value: 'te' } })

    await waitFor(() => {
      const advisoryCalls = fetchMock.mock.calls.filter(([input]) =>
        String(input).endsWith('/advisory'),
      )
      expect(advisoryCalls).toHaveLength(2)
      expect(JSON.parse(String(advisoryCalls[1][1]?.body)).language).toBe('te')
    })
    expect(await screen.findByText('ఆకులపై మచ్చలు ఏర్పడవచ్చు.')).not.toBeNull()
  })

  it.each([
    {
      action: 'replaces the selected image',
      nextFile: 'second-leaf.jpg',
      selectNextImage: (container: HTMLElement) =>
        selectImage(container, 'second-leaf.jpg'),
      analyzeDisabled: false,
    },
    {
      action: 'clears the selected image',
      nextFile: null,
      selectNextImage: () =>
        fireEvent.click(screen.getByRole('button', { name: 'Remove image' })),
      analyzeDisabled: true,
    },
  ])('aborts a pending prediction when the user $action', async (scenario) => {
    let resolvePending: (response: MockResponse) => void = () => {
      throw new Error('Prediction request was not started.')
    }
    let pendingSignal: AbortSignal | undefined
    const pendingResponse = new Promise<MockResponse>((resolve) => {
      resolvePending = resolve
    })
    fetchMock.mockImplementation(async (input, init) => {
      if (String(input).endsWith('/health')) {
        return jsonResponse(healthyResponse)
      }
      if (String(input).endsWith('/predict')) {
        pendingSignal = init?.signal ?? undefined
        return pendingResponse
      }
      throw new Error(`Unexpected request: ${String(input)}`)
    })

    const { container } = render(<App />)
    await screen.findByText('AI service ready')
    selectImage(container, 'first-leaf.jpg')
    fireEvent.click(screen.getByRole('button', { name: 'Analyze leaf' }))

    expect(
      await screen.findByText(
        'Looking at the leaf pattern and matching model classes.',
      ),
    ).not.toBeNull()
    scenario.selectNextImage(container)

    expect(pendingSignal?.aborted).toBe(true)
    await waitFor(() => {
      if (scenario.nextFile) {
        expect(screen.getByText(scenario.nextFile)).not.toBeNull()
      } else {
        expect(screen.queryByText('first-leaf.jpg')).toBeNull()
      }
      expect(
        (screen.getByRole('button', { name: 'Analyze leaf' }) as HTMLButtonElement)
          .disabled,
      ).toBe(scenario.analyzeDisabled)
    })

    resolvePending(jsonResponse(predictionResponse))
    await waitFor(() => {
      expect(screen.queryByText('Late blight')).toBeNull()
    })
  })
})
