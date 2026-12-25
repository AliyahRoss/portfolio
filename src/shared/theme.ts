// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { readChoice, saveChoice } from "./savedChoice"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const storageKey = "theme"

/**
 * Runs before the page is painted, so the right theme shows from the start.
 * A saved choice wins. Otherwise the site follows the visitor's system.
 */
export const themeScript = `(() => {
	let saved = null
	try { saved = localStorage.getItem("${storageKey}") } catch {}
	const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
	document.documentElement.dataset.theme = saved === "dark" || saved === "light" ? saved : system
})()`

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Theme = "dark" | "light"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Follows the visitor's system when it switches between light and dark, unless they picked a theme themselves.
 *
 * @returns A function that stops following
 */
export function followSystemTheme() {
	const query = matchMedia("(prefers-color-scheme: dark)")
	const _update = () => {
		if (readChoice(storageKey)) return
		const theme = query.matches ? "dark" : "light"
		showTheme(theme)
	}
	query.addEventListener("change", _update)
	return () => query.removeEventListener("change", _update)
}

/** Switches between light and dark, and remembers the choice. */
export function toggleTheme() {
	const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark"
	showTheme(theme)
	saveChoice(storageKey, theme)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Shows a theme on the whole page.
 *
 * @param theme - The theme to show
 */
function showTheme(theme: Theme) {
	document.documentElement.dataset.theme = theme
}
