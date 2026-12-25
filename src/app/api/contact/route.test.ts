// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { site } from "@/shared/site"
import { POST } from "./route"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const good = { email: "lady@example.com", message: "Mrow!", name: "Lady", seconds: 20, website: "" }
const resend = vi.fn<typeof fetch>()

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
beforeEach(() => {
	resend.mockResolvedValue(Response.json({ id: "1" }))
	vi.spyOn(console, "error").mockImplementation(() => {})
	vi.stubEnv("RESEND_API_KEY", "test-key")
	vi.stubGlobal("fetch", resend)
})

afterEach(() => {
	resend.mockReset()
	vi.restoreAllMocks()
	vi.unstubAllEnvs()
	vi.unstubAllGlobals()
})

test("a good message is emailed to me, and replies go to the visitor", async () => {
	const response = await post(good)
	expect(response.status).toBe(200)
	expect(resend).toHaveBeenCalledOnce()
	const [address, options] = resend.mock.calls[0] || []
	expect(address).toBe("https://api.resend.com/emails")
	const headers = new Headers(options && options.headers)
	expect(headers.get("authorization")).toBe("Bearer test-key")
	expect(headers.get("user-agent")).toBeTruthy()
	expect(JSON.parse(String(options && options.body))).toMatchObject({
		reply_to: "lady@example.com",
		subject: "Portfolio message from Lady",
		text: "Mrow!\n\nLady\nlady@example.com",
		to: site.email
	})
})

describe("nothing is sent when", () => {
	test("a part is missing, and the answer says which", async () => {
		const response = await post({ ...good, email: "lady" })
		expect(response.status).toBe(400)
		expect(Object.keys((await response.json()).errors)).toEqual(["email"])
	})

	test("the hidden text box is filled in", async () => {
		expect((await post({ ...good, website: "https://example.com" })).status).toBe(422)
	})

	test.each([0, 2.9, -5, "soon", null, undefined])("the form took %j seconds", async (seconds) => {
		expect((await post({ ...good, seconds })).status).toBe(422)
	})

	test("it comes from another website", async () => {
		expect((await post(good, { "sec-fetch-site": "cross-site" })).status).toBe(403)
	})

	test("it isn't JSON", async () => {
		expect((await post(good, { "content-type": "text/plain" })).status).toBe(415)
		expect((await post("{ oops")).status).toBe(422)
	})

	test("it's enormous", async () => {
		expect((await post({ ...good, message: "m".repeat(50_000) })).status).toBe(413)
	})

	afterEach(() => {
		expect(resend).not.toHaveBeenCalled()
	})
})

describe("the visitor hears about it when", () => {
	test("Resend refuses the email", async () => {
		resend.mockResolvedValue(Response.json({}, { status: 429 }))
		expect((await post(good)).status).toBe(502)
	})

	test("Resend can't be reached", async () => {
		resend.mockRejectedValue(new Error("No connection."))
		expect((await post(good)).status).toBe(502)
	})

	test("the key is missing", async () => {
		vi.stubEnv("RESEND_API_KEY", "")
		expect((await post(good)).status).toBe(502)
	})

	test("and the message itself is never logged", async () => {
		resend.mockRejectedValue(new Error("No connection."))
		await post(good)
		const logged = String(vi.mocked(console.error).mock.calls)
		expect(logged).not.toMatch(/Mrow|lady|Lady/)
	})
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Sends a message to the route.
 *
 * @param data - The message, or plain text
 * @param headers - Headers to change
 * @returns The answer
 */
function post(data: object | string, headers?: Record<string, string>) {
	const body = typeof data === "string" ? data : JSON.stringify(data)
	return POST(new Request("https://example.com/api/contact", {
		body,
		headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...headers },
		method: "POST"
	}))
}
