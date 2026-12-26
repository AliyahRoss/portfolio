// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { GET } from "./route"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const country = describePage("Soviet Union", "Country in Eurasia")
const service = vi.fn<typeof fetch>()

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

test("my own field comes first, then science", async () => {
	const comet = { pages: [country], text: "A comet is seen.", year: 1758 }
	const computer = { pages: [country, describePage("ENIAC", "First computer")], text: "ENIAC, a computer, runs.", year: 1946 }
	answer([comet, computer])
	expect(await (await ask("02-15")).json()).toEqual({
		href: "https://en.wikipedia.org/wiki/ENIAC",
		text: "ENIAC, a computer, runs.",
		year: 1946
	})
	expect(String(service.mock.calls[0])).toContain("/events/02/15")

	answer([comet])
	expect(await (await ask("02-15")).json()).toMatchObject({ year: 1758 })
})

test.each([
	"A computer scientist is killed.",
	"A satellite is destroyed by a missile.",
	"Militants release a video on their computers.",
	"The spacecraft crashes into the sea.",
	"A king is crowned."
])("this never shows: %s", async (text) => {
	answer([{ pages: [country], text, year: 2000 }])
	const response = await ask("02-15")
	expect(response.status).toBe(200)
	expect(await response.json()).toBeNull()
})

test.each(["", "2-15", "13-01", "02-32", "../../x"])("%j isn't a day, so Wikipedia isn't asked", async (day) => {
	expect((await ask(day)).status).toBe(400)
	expect(service).not.toHaveBeenCalled()
})

test("the page gets no event when Wikipedia is down", async () => {
	service.mockResolvedValue(new Response("", { status: 503 }))
	expect((await ask("02-15")).status).toBe(502)
	service.mockRejectedValue(new Error("No connection."))
	expect((await ask("02-15")).status).toBe(502)
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Makes Wikipedia answer with these events.
 *
 * @param events - The events
 */
function answer(events: { pages: ReturnType<typeof describePage>[], text: string, year: number }[]) {
	service.mockResolvedValue(Response.json({ events }))
}

/**
 * Asks for the event of a day.
 *
 * @param day - The day
 * @returns The answer
 */
function ask(day: string) {
	return GET(new Request(`http://localhost/api/today?day=${encodeURIComponent(day)}`))
}

/**
 * Describes an article the way Wikipedia does.
 *
 * @param title - Its title
 * @param description - What it's about
 * @returns The article
 */
function describePage(title: string, description: string) {
	const page = `https://en.wikipedia.org/wiki/${title}`
	return { content_urls: { desktop: { page } }, description, titles: { normalized: title } }
}
