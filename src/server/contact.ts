// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { checkMessage, readMessage, type ContactErrors, type ContactMessage } from "@/shared/contactMessage"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The most text one request can have. The longest message fits easily. */
const largestRequest = 40_000

/** Nobody fills in the form faster than this many seconds, except a program. */
const quickestVisitor = 3

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type Answer = { errors?: ContactErrors, status: number }

type Send = (message: ContactMessage) => Promise<void>

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Answers a request from the contact form: stops spam, checks the message and sends it.
 * Messages are never saved or logged.
 *
 * @param request - The request
 * @param send - Sends a checked message
 * @returns The status, and what's wrong with the message if something is
 */
export async function answerContact(request: Request, send: Send): Promise<Answer> {
	const origin = request.headers.get("sec-fetch-site")
	if (origin && origin !== "same-origin") return { status: 403 }
	if (request.headers.get("content-type") !== "application/json") return { status: 415 }

	const text = await request.text()
	if (text.length > largestRequest) return { status: 413 }
	const data = parse(text)
	if (isSpam(data)) return { status: 422 }

	const message = readMessage(data)
	const errors = checkMessage(message)
	if (Object.keys(errors).length) return { errors, status: 400 }
	try {
		await send(message)
		return { status: 200 }
	} catch (error) {
		console.error("A contact message couldn't be sent.", error)
		return { status: 502 }
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Spots programs that fill in forms. They fill in the text box that visitors can't see, or they're far too quick.
 *
 * @param data - What was sent
 * @returns Whether it's spam
 */
function isSpam(data: unknown) {
	const { seconds, website } = Object.assign({ seconds: 0, website: "" }, data)
	return website !== "" || !(Number(seconds) >= quickestVisitor)
}

/**
 * Reads JSON without failing.
 *
 * @param text - The text
 * @returns The data, or null if it isn't JSON
 */
function parse(text: string): unknown {
	try {
		return JSON.parse(text)
	} catch {
		return null
	}
}
