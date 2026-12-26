// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { expect, test } from "vitest"
import { Theme, themeScript } from "./theme"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const cases = [
	{ expected: Theme.dark, saved: Theme.dark, systemIsDark: false },
	{ expected: Theme.light, saved: Theme.light, systemIsDark: true },
	{ expected: Theme.dark, saved: null, systemIsDark: true },
	{ expected: Theme.light, saved: null, systemIsDark: false },
	{ expected: Theme.light, saved: "purple", systemIsDark: false }
]

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

test.each(cases)("saved $saved and dark system $systemIsDark shows $expected", ({ expected, saved, systemIsDark }) => {
	expect(runThemeScript(() => saved, systemIsDark)).toBe(expected)
})

test("still works when the browser blocks storage", () => {
	const _blocked = () => {
		throw new Error("Storage is blocked.")
	}
	expect(runThemeScript(_blocked, true)).toBe(Theme.dark)
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param getItem - What storage does when it's read
 * @param systemIsDark - Whether the visitor's system is in dark mode
 * @returns The theme the page ends up with
 */
function runThemeScript(getItem: () => string | null, systemIsDark: boolean) {
	const root = { dataset: { theme: "" } }
	const run = new Function("document", "localStorage", "matchMedia", themeScript)
	run({ documentElement: root }, { getItem }, () => ({ matches: systemIsDark }))
	return root.dataset.theme
}
