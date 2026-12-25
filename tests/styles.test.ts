// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { globSync, readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const componentFiles = globSync("src/components/**/*.tsx")
const componentStyles = globSync("src/components/**/*.module.css")
const coreStyles = globSync("src/components/core/**/*.module.css")

// Text colors, and every background each one sits on
const textPairs = [
	["text", "page"],
	["text", "card"],
	["heading", "page"],
	["heading", "card"],
	["text-muted", "page"],
	["text-muted", "card"],
	["text", "tint"],
	["accent", "card"],
	["action-text", "accent"],
	["action-text", "action"],
	["action-text", "signal"]
] as const

const css = readFileSync("src/styles/tokens.css", "utf8")
const panelStart = css.lastIndexOf("[data-panel] {")
const panelColors = ["cerulean", "espresso", "navy", "night", "wine"]
const tokens = readTokens(css.slice(0, panelStart))
const panelTokens = readTokens(css.slice(panelStart))

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
describe("colors", () => {
	test.each(textPairs)("%s is easy to read on %s in both modes", (text, background) => {
		for (const mode of ["light", "dark"] as const)
			expect(contrast(resolve(text, mode), resolve(background, mode)), mode).toBeGreaterThanOrEqual(4.5)
	})

	// Drawings need less contrast than text
	test.each(panelColors)("everything is easy to see on the %s panel", (color) => {
		for (const mode of ["light", "dark"] as const) {
			const panel = resolve(`panel-${color}`, mode)
			expect(contrast(resolvePanel("accent"), panel), mode).toBeGreaterThanOrEqual(3)
			expect(contrast(resolvePanel("text"), panel), mode).toBeGreaterThanOrEqual(4.5)
			expect(contrast(resolvePanel("text-muted"), panel), mode).toBeGreaterThanOrEqual(4.5)
		}
	})
})

describe("component styles", () => {
	test.each(componentStyles)("%s uses color variables", (path) => {
		expect(readFileSync(path, "utf8")).not.toMatch(/#[\da-f]{3,8}\b|rgba?\(|hsla?\(/i)
	})

	test.each(componentFiles)("%s sets no color codes", (path) => {
		expect(readFileSync(path, "utf8")).not.toMatch(/["'`]#[\da-f]{3,8}["'`]/i)
	})

	test.each(coreStyles)("%s sets no margin", (path) => {
		expect(readFileSync(path, "utf8")).not.toMatch(/^\s*margin/m)
	})
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Measures how easily two colors can be told apart, from 1 to 21. Body text needs at least 4.5.
 *
 * @param first - A hex color
 * @param second - The other hex color
 * @returns The contrast ratio
 */
function contrast(first: string, second: string) {
	const [darker, lighter] = [luminance(first), luminance(second)].sort((a, b) => a - b) as [number, number]
	return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Measures how bright a color looks.
 *
 * @param hex - The color, like #72231e
 * @returns The brightness, from 0 to 1
 */
function luminance(hex: string) {
	const [red, green, blue] = [1, 3, 5].map((start) => {
		const channel = parseInt(hex.slice(start, start + 2), 16) / 255
		const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
		return linear
	}) as [number, number, number]
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/**
 * Reads every variable in a piece of CSS.
 *
 * @param text - The CSS
 * @returns The value of each variable, by name
 */
function readTokens(text: string) {
	return new Map([...text.matchAll(/--([\w-]+): ([^;]+);/g)].map((match) => [match[1], match[2]] as [string, string]))
}

/**
 * Follows a variable to its final hex color.
 *
 * @param name - The variable name, without the dashes
 * @param mode - Light or dark
 * @returns The hex color
 */
function resolve(name: string, mode: "dark" | "light"): string {
	const value = tokens.get(name)
	if (!value) throw new Error(`There is no color named ${name}.`)
	const pair = value.match(/^light-dark\((.+), (.+)\)$/)
	const index = mode === "light" ? 1 : 2
	const picked = pair ? String(pair[index]) : value
	const variable = picked.match(/^var\(--(.+)\)$/)
	if (variable) return resolve(String(variable[1]), mode)
	return picked
}

/**
 * Finds the color that something gets inside a panel.
 *
 * @param name - The variable name, without the dashes
 * @returns The hex color
 */
function resolvePanel(name: string) {
	const value = String(panelTokens.get(name))
	if (value === "var(--white)") return resolve("white", "dark")
	return value
}
