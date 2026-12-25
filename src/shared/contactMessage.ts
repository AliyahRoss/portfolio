// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The most characters each part of a message can have. */
export const messageLimits = { email: 254, message: 5000, name: 100 } as const

const emailPattern = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:".]{2,}$/

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** What's wrong with each part of a message. Parts without a problem are left out. */
export type ContactErrors = Partial<Record<keyof ContactMessage, string>>

export type ContactMessage = { email: string, message: string, name: string }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Checks a message. The form uses this to help the visitor, and the server uses it because anyone can skip the form.
 *
 * @param message - The message
 * @returns What's wrong, or an empty object if everything is fine
 */
export function checkMessage({ email, message, name }: ContactMessage) {
	const errors: ContactErrors = {}
	if (!name) errors.name = "Please enter your name."
	else if (name.length > messageLimits.name) errors.name = "Please use a shorter name."
	if (!email) errors.email = "Please enter your email, so I can write back."
	else if (email.length > messageLimits.email || !emailPattern.test(email))
		errors.email = "Please check your email. It should look like name@example.com."
	if (!message) errors.message = "Please write a message."
	else if (message.length > messageLimits.message)
		errors.message = `Please keep it under ${messageLimits.message.toLocaleString("en-US")} characters.`
	return errors
}

/**
 * Picks the parts of a message out of anything that was sent. Missing parts become empty.
 *
 * @param data - What was sent
 * @returns The message, without extra spaces around it
 */
export function readMessage(data: unknown): ContactMessage {
	const parts = new Map(Object.entries(data || {}))
	const _read = (part: string) => {
		const value = parts.get(part)
		const text = typeof value === "string" ? value.trim() : ""
		return text
	}
	// The name goes in the subject line, so it can't have line breaks
	return { email: _read("email"), message: _read("message"), name: _read("name").replace(/[\s\p{Cc}]+/gu, " ") }
}
