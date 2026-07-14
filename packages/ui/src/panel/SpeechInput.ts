/**
 * Voice input via the Web Speech API.
 * Note: Chrome's implementation sends recognition audio to Google servers.
 * Not supported in Firefox — callers must feature-detect via isSpeechInputSupported()
 * before offering voice input in the UI.
 * Scope: intended for verb-like task instructions, not for dictating long digit
 * sequences (e.g. barcodes) — ASR has no checksum to catch misheard digits there.
 */

// lib.dom.d.ts has no SpeechRecognition types. Minimal structural declarations
// for just what we use, to avoid a dependency on @types/dom-speech-recognition.
interface SpeechRecognitionResultLike {
	readonly isFinal: boolean
	readonly [index: number]: { readonly transcript: string }
}

interface SpeechRecognitionEventLike {
	readonly resultIndex: number
	readonly results: ArrayLike<SpeechRecognitionResultLike>
}

interface SpeechRecognitionErrorEventLike {
	readonly error: string
}

interface SpeechRecognitionLike extends EventTarget {
	lang: string
	continuous: boolean
	interimResults: boolean
	onresult: ((event: SpeechRecognitionEventLike) => void) | null
	onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null
	onend: (() => void) | null
	onstart: (() => void) | null
	start(): void
	stop(): void
	abort(): void
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | undefined {
	const w = window as unknown as {
		SpeechRecognition?: SpeechRecognitionCtor
		webkitSpeechRecognition?: SpeechRecognitionCtor
	}
	return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export function isSpeechInputSupported(): boolean {
	return Boolean(getSpeechRecognitionCtor())
}

export type SpeechInputState = 'idle' | 'listening' | 'denied' | 'error'

export interface SpeechInputCallbacks {
	/** Live interim transcript — write into the task input for feedback */
	onInterim: (text: string) => void
	/** Final transcript for one utterance */
	onFinal: (text: string) => void
	onStateChange: (state: SpeechInputState) => void
}

/**
 * Wraps a single-utterance SpeechRecognition session. A fresh recognition
 * instance is created on every start() call since continuous=false sessions
 * end themselves after one utterance and cannot be restarted reliably.
 */
export class SpeechInput {
	#ctor: SpeechRecognitionCtor
	#lang: string
	#callbacks: SpeechInputCallbacks
	#recognition: SpeechRecognitionLike | null = null

	constructor(lang: string, callbacks: SpeechInputCallbacks) {
		const ctor = getSpeechRecognitionCtor()
		if (!ctor) {
			throw new Error('SpeechRecognition is not supported in this browser')
		}
		this.#ctor = ctor
		this.#lang = lang
		this.#callbacks = callbacks
	}

	start(): void {
		const recognition = new this.#ctor()
		recognition.lang = this.#lang
		recognition.continuous = false
		recognition.interimResults = true

		recognition.onstart = () => this.#callbacks.onStateChange('listening')
		recognition.onresult = (event) => this.#handleResult(event)
		recognition.onerror = (event) => this.#handleError(event)
		recognition.onend = () => this.#callbacks.onStateChange('idle')

		this.#recognition = recognition
		recognition.start()
	}

	/** Graceful stop — fires a final result for in-progress speech before ending. */
	stop(): void {
		this.#recognition?.stop()
	}

	dispose(): void {
		if (!this.#recognition) return
		this.#recognition.abort()
		this.#recognition.onresult = null
		this.#recognition.onerror = null
		this.#recognition.onend = null
		this.#recognition.onstart = null
		this.#recognition = null
	}

	#handleResult(event: SpeechRecognitionEventLike): void {
		let interimTranscript = ''
		let finalTranscript = ''
		for (let i = event.resultIndex; i < event.results.length; i++) {
			const result = event.results[i]
			const transcript = result[0].transcript
			if (result.isFinal) {
				finalTranscript += transcript
			} else {
				interimTranscript += transcript
			}
		}
		if (finalTranscript) {
			this.#callbacks.onFinal(finalTranscript)
		} else if (interimTranscript) {
			this.#callbacks.onInterim(interimTranscript)
		}
	}

	#handleError(event: SpeechRecognitionErrorEventLike): void {
		if (event.error === 'not-allowed') {
			this.#callbacks.onStateChange('denied')
		} else if (event.error === 'no-speech') {
			this.#callbacks.onStateChange('idle')
		} else {
			this.#callbacks.onStateChange('error')
		}
	}
}
