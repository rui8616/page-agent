import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Panel } from './Panel'
import type { PanelAgentAdapter } from './types'

/** Minimal structural fake of the browser's SpeechRecognition instance, mirrors SpeechInput.test.ts. */
class FakeSpeechRecognition extends EventTarget {
	static instances: FakeSpeechRecognition[] = []

	lang = ''
	continuous = false
	interimResults = false
	onresult: ((event: unknown) => void) | null = null
	onerror: ((event: { error: string }) => void) | null = null
	onend: (() => void) | null = null
	onstart: (() => void) | null = null

	constructor() {
		super()
		FakeSpeechRecognition.instances.push(this)
	}

	start(): void {
		this.onstart?.()
	}
	stop(): void {
		this.onend?.()
	}
	abort(): void {
		// no-op for tests
	}
}

class FakeAgent extends EventTarget implements PanelAgentAdapter {
	status: PanelAgentAdapter['status'] = 'idle'
	lastResult: PanelAgentAdapter['lastResult'] = null
	history: PanelAgentAdapter['history'] = []
	task = ''
	onAskUser?: PanelAgentAdapter['onAskUser']

	execute = vi.fn()
	stop = vi.fn()
	dispose = vi.fn()
}

describe('Panel voice input wiring', () => {
	beforeEach(() => {
		FakeSpeechRecognition.instances = []
		;(window as unknown as Record<string, unknown>).SpeechRecognition = FakeSpeechRecognition
	})

	afterEach(() => {
		delete (window as unknown as Record<string, unknown>).SpeechRecognition
		document.body.innerHTML = ''
	})

	it('does not render a mic button when voiceInput is not configured', () => {
		const panel = new Panel(new FakeAgent(), {})
		expect(panel.wrapper.querySelector('button[title]')).toBeTruthy() // sanity: other buttons exist
		expect(FakeSpeechRecognition.instances).toHaveLength(0)
		expect(panel.wrapper.innerHTML).not.toContain('🎤')
	})

	it('renders a mic button when voiceInput is enabled and supported', () => {
		const panel = new Panel(new FakeAgent(), { voiceInput: true })
		const micButton = panel.wrapper.querySelector('button[title="Voice input"]')
		expect(micButton).toBeTruthy()
	})

	it('starts listening on mic click and reflects state in the button title', () => {
		const panel = new Panel(new FakeAgent(), { voiceInput: true })
		const micButton = panel.wrapper.querySelector<HTMLButtonElement>('button[title="Voice input"]')!

		micButton.click()

		expect(FakeSpeechRecognition.instances).toHaveLength(1)
		expect(micButton.title).toBe('Stop listening')
	})

	it('writes final transcripts into the task input', () => {
		const panel = new Panel(new FakeAgent(), { voiceInput: true })
		const micButton = panel.wrapper.querySelector<HTMLButtonElement>('button[title="Voice input"]')!
		const taskInput = panel.wrapper.querySelector<HTMLInputElement>('input')!

		micButton.click()
		const instance = FakeSpeechRecognition.instances[0]
		instance.onresult?.({
			resultIndex: 0,
			results: [Object.assign([{ transcript: 'click the button' }], { isFinal: true })],
		})

		expect(taskInput.value).toBe('click the button')
	})

	it('shows a denied hint without throwing when the mic permission is refused', () => {
		const panel = new Panel(new FakeAgent(), { voiceInput: true })
		const micButton = panel.wrapper.querySelector<HTMLButtonElement>('button[title="Voice input"]')!

		micButton.click()
		const instance = FakeSpeechRecognition.instances[0]

		expect(() => instance.onerror?.({ error: 'not-allowed' })).not.toThrow()
		expect(micButton.title).toBe('Microphone permission denied')
	})

	it('stops listening when the input area is hidden (task starts running)', () => {
		const agent = new FakeAgent()
		const panel = new Panel(agent, { voiceInput: true })
		const micButton = panel.wrapper.querySelector<HTMLButtonElement>('button[title="Voice input"]')!
		micButton.click()
		const instance = FakeSpeechRecognition.instances[0]
		const stopSpy = vi.spyOn(instance, 'stop')

		agent.status = 'running'
		agent.dispatchEvent(new Event('statuschange'))

		expect(stopSpy).toHaveBeenCalled()
	})

	it('disposes the speech input when the panel is disposed', () => {
		const agent = new FakeAgent()
		const panel = new Panel(agent, { voiceInput: true })
		const micButton = panel.wrapper.querySelector<HTMLButtonElement>('button[title="Voice input"]')!
		micButton.click()
		const instance = FakeSpeechRecognition.instances[0]
		const abortSpy = vi.spyOn(instance, 'abort')

		panel.dispose()

		expect(abortSpy).toHaveBeenCalled()
	})

	it('recognizes Japanese when the panel language is ja-JP', () => {
		const panel = new Panel(new FakeAgent(), { language: 'ja-JP', voiceInput: true })
		const micButton = panel.wrapper.querySelector<HTMLButtonElement>('button[title="音声入力"]')!

		micButton.click()

		expect(FakeSpeechRecognition.instances[0].lang).toBe('ja-JP')
	})
})
