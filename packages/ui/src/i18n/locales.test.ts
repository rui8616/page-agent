import { describe, expect, it } from 'vitest'

import { I18n } from './index'
import { locales } from './locales'

/** Flatten an object into sorted dot-separated leaf key paths. */
function deepKeys(obj: Record<string, unknown>, prefix = ''): string[] {
	return Object.entries(obj).flatMap(([key, value]) => {
		const path = prefix ? `${prefix}.${key}` : key
		return typeof value === 'object' && value !== null
			? deepKeys(value as Record<string, unknown>, path)
			: [path]
	})
}

describe('locales', () => {
	it('includes ja-JP', () => {
		expect(Object.keys(locales)).toContain('ja-JP')
	})

	it('every locale matches the key structure of en-US', () => {
		const base = deepKeys(locales['en-US']).sort()
		for (const [lang, translations] of Object.entries(locales)) {
			expect(deepKeys(translations).sort(), `structure of ${lang}`).toEqual(base)
		}
	})
})

describe('I18n with ja-JP', () => {
	it('translates panel keys to Japanese', () => {
		const i18n = new I18n('ja-JP')
		expect(i18n.t('ui.panel.voiceStart')).toBe('音声入力')
		expect(i18n.t('ui.panel.step', { number: '3' })).toBe('ステップ 3')
	})
})
