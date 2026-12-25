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
	["a nested if", "export const a = (b: number) => {\n\tif (b) {\n\t\tb++\n\t\tif (b > 1) b--\n\t}\n\treturn b\n}"],
	["a nested function without an underscore", "export const a = () => {\n\tconst b = () => 1\n\treturn b()\n}"],
	["a returned ternary", "export const a = (b: number) => {\n\treturn b ? 1 : 2\n}"],
	["an error message without a period", "throw new Error(\"Broken\")"],
	["for...in", "for (const a in {}) console.log(a)"],
	["forEach", "[1].forEach((a) => console.log(a))"],
	["optional chaining", "export const a = globalThis.location?.href"],
	["the ?? operator", "export const a = globalThis.name ?? 1"]
] as const

const linter = new ESLint()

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

	test("ask for a comment on every top-level function", async () => {
		expect(await rulesBroken("export const a = () => 1", "shared")).toContain("jsdoc/require-jsdoc")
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
