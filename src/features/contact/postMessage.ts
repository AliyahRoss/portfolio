// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ContactErrors, ContactMessage } from "@/shared/contactMessage"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Outcome = { errors: ContactErrors, status: "failed" | "invalid" | "sent" }

/** The message, plus what the server needs to spot spam. */
type Letter = ContactMessage & { seconds: number, website: string }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Sends a message to the server.
 *
 * @param letter - The message
 * @returns Whether it was sent, and what's wrong with it if the server refused it
 */
export async function postMessage(letter: Letter): Promise<Outcome> {
	try {
		const response = await fetch("/api/contact", {
			body: JSON.stringify(letter),
			headers: { "Content-Type": "application/json" },
			method: "POST"
		})
		if (response.ok) return { errors: {}, status: "sent" }
		if (response.status !== 400) return { errors: {}, status: "failed" }
		const { errors } = await response.json()
		return { errors, status: "invalid" }
	} catch {
		return { errors: {}, status: "failed" }
	}
}
