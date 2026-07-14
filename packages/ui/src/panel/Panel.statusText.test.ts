import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Panel } from './Panel'
import { FakeAgent } from './testUtils'

describe('Panel status text swap', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
		document.body.innerHTML = ''
	})

	function statusTextOf(panel: Panel): HTMLElement {
		return panel.wrapper.querySelector<HTMLElement>('[class*="statusText"]')!
	}

	it('swaps the header text through the three-phase exit/enter sequence', () => {
		const agent = new FakeAgent()
		const panel = new Panel(agent, {})
		const statusText = statusTextOf(panel)
		const initial = statusText.textContent

		agent.dispatchEvent(new CustomEvent('activity', { detail: { type: 'thinking' } }))
		// polling loop runs every 3 * swap duration (450ms with the 150ms fallback)
		vi.advanceTimersByTime(450)
		expect(statusText.className).toContain('is-exit')
		expect(statusText.textContent).toBe(initial)

		// after one swap duration the text is replaced and the exit class is gone
		vi.advanceTimersByTime(150)
		expect(statusText.textContent).toBe('Thinking...')
		expect(statusText.className).not.toContain('is-exit')
	})

	it('queues a second change and applies it on a later tick', () => {
		const agent = new FakeAgent()
		const panel = new Panel(agent, {})
		const statusText = statusTextOf(panel)

		agent.dispatchEvent(new CustomEvent('activity', { detail: { type: 'thinking' } }))
		vi.advanceTimersByTime(450 + 150 + 150) // full swap settles
		agent.dispatchEvent(new CustomEvent('activity', { detail: { type: 'error', message: 'boom' } }))
		vi.advanceTimersByTime(450 + 150)
		expect(statusText.textContent).toBe('boom')
	})
})
