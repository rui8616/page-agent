import { afterEach, describe, expect, it } from 'vitest'

import { Panel } from './Panel'
import { FakeAgent } from './testUtils'

describe('Panel input area reveal', () => {
	afterEach(() => {
		document.body.innerHTML = ''
	})

	function inputSectionOf(panel: Panel): HTMLElement {
		return panel.wrapper.querySelector<HTMLElement>('[data-open]')!
	}

	it('opens the input area with data-open on construction (initial idle state)', () => {
		const panel = new Panel(new FakeAgent(), {})
		const section = inputSectionOf(panel)
		expect(section.getAttribute('data-open')).toBe('true')
		expect(section.hasAttribute('inert')).toBe(false)
	})

	it('closes the input area and makes it inert while a task runs', () => {
		const agent = new FakeAgent()
		const panel = new Panel(agent, {})

		agent.status = 'running'
		agent.dispatchEvent(new Event('statuschange'))

		const section = inputSectionOf(panel)
		expect(section.getAttribute('data-open')).toBe('false')
		expect(section.hasAttribute('inert')).toBe(true)
	})
})
