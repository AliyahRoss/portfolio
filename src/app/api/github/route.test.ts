// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { GET } from "./route"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const service = vi.fn<typeof fetch>()

vi.mock("next/server", () => ({ connection: async () => {} }))

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
beforeEach(() => {
	vi.spyOn(console, "error").mockImplementation(() => {})
	vi.stubGlobal("fetch", service)
})

afterEach(() => {
	service.mockReset()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

test("shows the newest change to each of my own projects, newest first", async () => {
	answer({
		"/repos/me/cats/commits": [describeCommit("Cats > Naps\n- Longer naps", "2026-01-01T10:00:00Z")],
		"/repos/me/chip/commits": [describeCommit("Chip > Pins", "2026-02-01T10:00:00Z")],
		"/users/AliyahRoss/repos": [
			describeRepo("cats"),
			describeRepo("chip"),
			{ ...describeRepo("copy"), fork: true },
			{ ...describeRepo("empty"), size: 0 }
		]
	})
	expect(await (await GET()).json()).toEqual([
		{ change: "Chip > Pins", date: "2026-02-01T10:00:00Z", href: "https://github.com/me/chip", name: "chip" },
		{ change: "Cats > Naps", date: "2026-01-01T10:00:00Z", href: "https://github.com/me/cats", name: "cats" }
	])
})

test("the page gets no updates when GitHub is down or busy", async () => {
	service.mockResolvedValue(new Response("", { status: 403 }))
	expect((await GET()).status).toBe(502)
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Makes GitHub answer.
 *
 * @param answers - What each address answers with
 */
function answer(answers: Record<string, unknown>) {
	service.mockImplementation(async (address) => Response.json(answers[new URL(String(address)).pathname]))
}

/**
 * Describes a change the way GitHub does.
 *
 * @param message - What changed
 * @param date - When
 * @returns The change
 */
function describeCommit(message: string, date: string) {
	return { commit: { committer: { date }, message } }
}

/**
 * Describes a project the way GitHub does.
 *
 * @param name - Its name
 * @returns The project
 */
function describeRepo(name: string) {
	return { fork: false, full_name: `me/${name}`, html_url: `https://github.com/me/${name}`, name, size: 10 }
}
