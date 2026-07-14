import { afterEach, describe, expect, it } from 'vitest'

import { Panel } from './Panel'
import { FakeAgent } from './testUtils'

describe('Panel icon swap', () => {
	afterEach(() => {
		document.body.innerHTML = ''
	})

	it('cross-fades the action button from close (X) to stop (■) while running', () => {
		const agent = new FakeAgent()
		const panel = new Panel(agent, {})
		const actionSwap = panel.wrapper.querySelector('button[title="Close"] [data-state]')!
		expect(actionSwap.getAttribute('data-state')).toBe('b')

		agent.status = 'running'
		agent.dispatchEvent(new Event('statuschange'))

		expect(actionSwap.getAttribute('data-state')).toBe('a')
	})

	it('flips the expand chevron via data-state on toggle', () => {
		const panel = new Panel(new FakeAgent(), {})
		const expandButton = panel.wrapper.querySelector<HTMLButtonElement>(
			'button[title="Expand history"]'
		)!
		const chevronSwap = expandButton.querySelector('[data-state]')!
		expect(chevronSwap.getAttribute('data-state')).toBe('a')

		expandButton.click()

		expect(chevronSwap.getAttribute('data-state')).toBe('b')
	})
})
