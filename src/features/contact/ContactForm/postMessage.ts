// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ContactMessage } from "@/shared/requests/contactMessage"
import { StatusCode } from "@/shared/requests/statusCode"
import { FormStatus, type Progress } from "./formStatus"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const contactAddress = "/api/contact" // Where my server takes messages.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// The message, plus what the server needs to spot spam.
type Letter = ContactMessage & { seconds: number, website: string }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param letter - The message
 * @returns Whether it was sent, and what's wrong with it if the server refused it
 */
export async function postMessage(letter: Letter): Promise<Progress> {
	try {
		const response = await fetch(contactAddress, {
			body: JSON.stringify(letter),
			headers: { "Content-Type": "application/json" },
			method: "POST"
		})
		if (response.ok) return { errors: {}, status: FormStatus.sent }
		if (response.status !== StatusCode.badRequest) return { errors: {}, status: FormStatus.failed }
		const { errors } = await response.json()
		return { errors, status: FormStatus.invalid }
	} catch {
		return { errors: {}, status: FormStatus.failed }
	}
}
