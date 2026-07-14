import { vi } from 'vitest'

import type { PanelAgentAdapter } from './types'

/** Minimal structural fake of the browser's SpeechRecognition instance, mirrors SpeechInput.test.ts. */
export class FakeSpeechRecognition extends EventTarget {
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

export class FakeAgent extends EventTarget implements PanelAgentAdapter {
	status: PanelAgentAdapter['status'] = 'idle'
	lastResult: PanelAgentAdapter['lastResult'] = null
	history: PanelAgentAdapter['history'] = []
	task = ''
	onAskUser?: PanelAgentAdapter['onAskUser']

	execute = vi.fn()
	stop = vi.fn()
	dispose = vi.fn()
}
