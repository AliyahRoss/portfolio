// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { ESLint } from "eslint"
import { describe, expect, test } from "vitest"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const allowed = [
	["an early return", "export const a = (b: number) => {\n\tif (b) return 1\n\treturn 2\n}"],
	["else if", "export const a = (b: number) => {\n\tlet c = 0\n\tif (b === 1) c = 1\n\telse if (b === 2) c = 2\n\treturn c\n}"],
	["a loop that saves the length", "for (let i = 0, len = name.length; i < len; i++) console.log(name[i])"],
	["an enum", "export enum Act {\n\tsit = \"sit\",\n\twalk = \"walk\"\n}"],
	["map, filter and find", "export const a = [1].map((b) => b).filter((b) => b).find((b) => b)"],
	["a ternary that assigns", "export const a = Math.random() > 0.5 ? 1 : 2"]
] as const

const forbiddenImports = [
	["components/core", "@/components/custom/Chip"],
	["components/custom", "@/features/cats"],
	["content", "@/components/core/Button"],
	["features/cats", "@/features/board"],
	["features/cats", "@/server/email"],
	["server", "@/components/core/Button"],
	["shared", "@/content/projects"]
] as const

const forbiddenSyntax = [
	["a default parameter", "export const a = (b = 1) => b"],
	["a deeply nested function", "export const a = () => () => () => () => 1"],
	["a list of words as a type", "export type A = \"b\" | \"c\""],
	["a loop inside a loop", "for (let i = 0; i < 2; i++) {\n\tfor (let j = 0; j < 2; j++) console.log(i, j)\n}"],
	["a loop that reads the length every time", "for (let i = 0; i < name.length; i++) console.log(i)"],
	["a lowercase enum name", "export enum act {\n\tsit = \"sit\"\n}"],
	["a nested if", "export const a = (b: number) => {\n\tif (b) {\n\t\tb++\n\t\tif (b > 1) b--\n\t}\n\treturn b\n}"],
	["a nested function without an underscore", "export const a = () => {\n\tconst b = () => 1\n\treturn b()\n}"],
	["a returned ternary", "export const a = (b: number) => {\n\treturn b ? 1 : 2\n}"],
	["an enum value without its own text", "export enum Act {\n\tsit\n}"],
	["an error message without a period", "throw new Error(\"Broken\")"],
	["for...in", "for (const a in {}) console.log(a)"],
	["for...of", "for (const a of [1]) console.log(a)"],
	["forEach", "[1].forEach((a) => console.log(a))"],
	["optional chaining", "export const a = globalThis.location?.href"],
	["the ?? operator", "export const a = globalThis.name ?? 1"]
] as const

const linter = new ESLint()

const ownClass = "class Cat {}\n\n"

// The title of a section, without the empty line after it.
const separator = ["*".repeat(117), `Exports ${"*".repeat(108)}`, "*".repeat(117)].map((line) => `// ${line}\n`).join("")

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

describe("coding rules", () => {
	test.each(allowed)("allow %s", async (_name, code) => {
		expect(await rulesBroken(code, "shared")).not.toContain("no-restricted-syntax")
	})

	test.each(forbiddenSyntax)("stop %s", async (_name, code) => {
		expect(await rulesBroken(code, "shared")).toContain("no-restricted-syntax")
	})

	test.each(forbiddenImports)("stop %s from importing %s", async (folder, path) => {
		expect(await rulesBroken(`import "${path}"`, folder)).toContain("no-restricted-imports")
	})

	test("let app import from any folder", async () => {
		expect(await rulesBroken(`import "@/features/cats"`, "app")).not.toContain("no-restricted-imports")
	})

	test("let a factory create its class", async () => {
		const factory = "export function newCat() {\n\treturn new Cat()\n}"
		expect(await rulesBroken(ownClass + factory, "shared")).not.toContain("structure/factories")
	})

	test("stop anything else from creating a class", async () => {
		const elsewhere = "export function findCat() {\n\treturn new Cat()\n}"
		expect(await rulesBroken(ownClass + elsewhere, "shared")).toContain("structure/factories")
	})

	test("ask for an empty line after a section's title", async () => {
		expect(await rulesBroken(`${separator}export const a = 1`, "shared")).toContain("structure/sectionSpacing")
	})

	test("allow a section's title with an empty line after it", async () => {
		expect(await rulesBroken(`${separator}\nexport const a = 1`, "shared")).not.toContain("structure/sectionSpacing")
	})

	test("ask what goes into a function and what comes out", async () => {
		expect(await rulesBroken("export const a = (b: number) => b", "shared")).toContain("jsdoc/require-jsdoc")
		expect(await rulesBroken("export function a() {\n\treturn 1\n}", "shared")).toContain("jsdoc/require-jsdoc")
		expect(await rulesBroken("export function a() {\n\tconsole.log(1)\n}", "shared")).not.toContain("jsdoc/require-jsdoc")
	})

	test("keep JSDoc for functions", async () => {
		expect(await rulesBroken("/** The most. */\nexport const a = 1", "shared")).toContain("structure/plainComments")
		expect(await rulesBroken("// The most.\nexport const a = 1", "shared")).not.toContain("structure/plainComments")
	})

	test("let a feature import from itself", async () => {
		const code = "import \"@/features/cats/cat/cat\""
		expect(await rulesBroken(code, "features/cats")).not.toContain("no-restricted-imports")
	})
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * Checks a piece of code as if it were a file in the given folder.
 *
 * @param code - The code to check
 * @param folder - The folder inside src
 * @returns The names of the rules it breaks
 */
async function rulesBroken(code: string, folder: string) {
	const [result] = await linter.lintText(`${code}\n`, { filePath: `src/${folder}/example.ts` })
	if (!result) throw new Error("ESLint returned no result.")
	return result.messages.map((message) => message.ruleId)
}
