// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { userAgent } from "@/server/readService"
import type { ContactMessage } from "@/shared/requests/contactMessage"
import { site } from "@/shared/site/site"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const address = "https://api.resend.com/emails" // Where Resend takes emails.

// Resend's own sender. It can only write to the email of the account the key belongs to, which is mine.
const sender = "Portfolio <onboarding@resend.dev>"

const timeLimit = 10_000 // How long Resend gets to answer, in milliseconds.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Emails a visitor's message to me. Replying to it writes back to the visitor.
 *
 * @param message - The message, already checked
 * @returns Nothing, once Resend has accepted it. It fails if Resend doesn't.
 */
export async function sendEmail({ email, message, name }: ContactMessage) {
	const key = process.env.RESEND_API_KEY
	if (!key) throw new Error("RESEND_API_KEY is missing.")

	const response = await fetch(address, {
		body: JSON.stringify({
			from: sender,
			reply_to: email,
			subject: `Portfolio message from ${name}`,
			text: `${message}\n\n${name}\n${email}`,
			to: site.email
		}),
		// Resend refuses requests without a User-Agent
		headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json", "User-Agent": userAgent },
		method: "POST",
		signal: AbortSignal.timeout(timeLimit)
	})
	if (!response.ok) throw new Error(`Resend answered with ${response.status}.`)
}
