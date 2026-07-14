import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SpeechInput, isSpeechInputSupported } from './SpeechInput'

/** Minimal structural fake of the browser's SpeechRecognition instance. */
class FakeSpeechRecognition extends EventTarget {
	static instances: FakeSpeechRecognition[] = []

	lang = ''
	continuous = false
	interimResults = false
	onresult: ((event: unknown) => void) | null = null
	onerror: ((event: { error: string }) => void) | null = null
	onend: (() => void) | null = null
	onstart: (() => void) | null = null

	started = false
	stopped = false
	aborted = false

	constructor() {
		super()
		FakeSpeechRecognition.instances.push(this)
	}

	start(): void {
		this.started = true
		this.onstart?.()
	}

	stop(): void {
		this.stopped = true
	}

	abort(): void {
		this.aborted = true
	}
}

function makeResultEvent(transcript: string, isFinal: boolean) {
	return {
		resultIndex: 0,
		results: [Object.assign([{ transcript, confidence: 1 }], { isFinal })],
	}
}

describe('isSpeechInputSupported', () => {
	afterEach(() => {
		delete (window as unknown as Record<string, unknown>).SpeechRecognition
		delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition
	})

	it('returns false when neither SpeechRecognition nor webkitSpeechRecognition exist', () => {
		expect(isSpeechInputSupported()).toBe(false)
	})

	it('returns true when webkitSpeechRecognition exists', () => {
		;(window as unknown as Record<string, unknown>).webkitSpeechRecognition = FakeSpeechRecognition
		expect(isSpeechInputSupported()).toBe(true)
	})

	it('returns true when SpeechRecognition exists', () => {
		;(window as unknown as Record<string, unknown>).SpeechRecognition = FakeSpeechRecognition
		expect(isSpeechInputSupported()).toBe(true)
	})
})

describe('SpeechInput', () => {
	beforeEach(() => {
		FakeSpeechRecognition.instances = []
		;(window as unknown as Record<string, unknown>).SpeechRecognition = FakeSpeechRecognition
	})

	afterEach(() => {
		delete (window as unknown as Record<string, unknown>).SpeechRecognition
		delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition
	})

	it('throws when constructed without browser support', () => {
		delete (window as unknown as Record<string, unknown>).SpeechRecognition
		expect(
			() =>
				new SpeechInput('en-US', { onInterim: vi.fn(), onFinal: vi.fn(), onStateChange: vi.fn() })
		).toThrow()
	})

	it('configures a fresh recognition instance with the given language on start()', () => {
		const speechInput = new SpeechInput('ja-JP', {
			onInterim: vi.fn(),
			onFinal: vi.fn(),
			onStateChange: vi.fn(),
		})

		speechInput.start()

		expect(FakeSpeechRecognition.instances).toHaveLength(1)
		const instance = FakeSpeechRecognition.instances[0]
		expect(instance.lang).toBe('ja-JP')
		expect(instance.continuous).toBe(false)
		expect(instance.interimResults).toBe(true)
		expect(instance.started).toBe(true)
	})

	it('reports listening state once recognition starts', () => {
		const onStateChange = vi.fn()
		const speechInput = new SpeechInput('en-US', {
			onInterim: vi.fn(),
			onFinal: vi.fn(),
			onStateChange,
		})

		speechInput.start()

		expect(onStateChange).toHaveBeenCalledWith('listening')
	})

	it('forwards interim transcripts via onInterim', () => {
		const onInterim = vi.fn()
		const onFinal = vi.fn()
		const speechInput = new SpeechInput('en-US', { onInterim, onFinal, onStateChange: vi.fn() })
		speechInput.start()

		const instance = FakeSpeechRecognition.instances[0]
		instance.onresult?.(makeResultEvent('hello wor', false))

		expect(onInterim).toHaveBeenCalledWith('hello wor')
		expect(onFinal).not.toHaveBeenCalled()
	})

	it('forwards final transcripts via onFinal', () => {
		const onInterim = vi.fn()
		const onFinal = vi.fn()
		const speechInput = new SpeechInput('en-US', { onInterim, onFinal, onStateChange: vi.fn() })
		speechInput.start()

		const instance = FakeSpeechRecognition.instances[0]
		instance.onresult?.(makeResultEvent('hello world', true))

		expect(onFinal).toHaveBeenCalledWith('hello world')
		expect(onInterim).not.toHaveBeenCalled()
	})

	it('reports denied state on a not-allowed error', () => {
		const onStateChange = vi.fn()
		const speechInput = new SpeechInput('en-US', {
			onInterim: vi.fn(),
			onFinal: vi.fn(),
			onStateChange,
		})
		speechInput.start()

		FakeSpeechRecognition.instances[0].onerror?.({ error: 'not-allowed' })

		expect(onStateChange).toHaveBeenCalledWith('denied')
	})

	it('reports idle state on a no-speech error', () => {
		const onStateChange = vi.fn()
		const speechInput = new SpeechInput('en-US', {
			onInterim: vi.fn(),
			onFinal: vi.fn(),
			onStateChange,
		})
		speechInput.start()

		FakeSpeechRecognition.instances[0].onerror?.({ error: 'no-speech' })

		expect(onStateChange).toHaveBeenCalledWith('idle')
	})

	it('reports error state on other error codes', () => {
		const onStateChange = vi.fn()
		const speechInput = new SpeechInput('en-US', {
			onInterim: vi.fn(),
			onFinal: vi.fn(),
			onStateChange,
		})
		speechInput.start()

		FakeSpeechRecognition.instances[0].onerror?.({ error: 'network' })

		expect(onStateChange).toHaveBeenCalledWith('error')
	})

	it('reports idle state when recognition ends', () => {
		const onStateChange = vi.fn()
		const speechInput = new SpeechInput('en-US', {
			onInterim: vi.fn(),
			onFinal: vi.fn(),
			onStateChange,
		})
		speechInput.start()
		onStateChange.mockClear()

		FakeSpeechRecognition.instances[0].onend?.()

		expect(onStateChange).toHaveBeenCalledWith('idle')
	})

	it('stop() gracefully stops the underlying recognition', () => {
		const speechInput = new SpeechInput('en-US', {
			onInterim: vi.fn(),
			onFinal: vi.fn(),
			onStateChange: vi.fn(),
		})
		speechInput.start()

		speechInput.stop()

		expect(FakeSpeechRecognition.instances[0].stopped).toBe(true)
	})

	it('dispose() aborts the underlying recognition and detaches handlers', () => {
		const onFinal = vi.fn()
		const speechInput = new SpeechInput('en-US', {
			onInterim: vi.fn(),
			onFinal,
			onStateChange: vi.fn(),
		})
		speechInput.start()
		const instance = FakeSpeechRecognition.instances[0]

		speechInput.dispose()

		expect(instance.aborted).toBe(true)
		expect(instance.onresult).toBeNull()

		// Late events on the now-detached instance must not reach callbacks.
		instance.onresult?.(makeResultEvent('late', true))
		expect(onFinal).not.toHaveBeenCalled()
	})

	it('dispose() before start() does not throw', () => {
		const speechInput = new SpeechInput('en-US', {
			onInterim: vi.fn(),
			onFinal: vi.fn(),
			onStateChange: vi.fn(),
		})

		expect(() => speechInput.dispose()).not.toThrow()
	})
})
