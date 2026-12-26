"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Button } from "@/components/core/Button/Button"
import { Field } from "@/components/core/Field/Field"
import { TextLink } from "@/components/core/TextLink/TextLink"
import { SentNote } from "@/features/contact/SentNote/SentNote"
import { messageLimits, type ContactErrors } from "@/shared/requests/contactMessage"
import styles from "./ContactForm.module.css"
import { FormStatus } from "./formStatus"
import { contactAddress } from "./postMessage"
import { useContactForm } from "./useContactForm"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type ContactFormProps = {
	email: string // Where to write if the form doesn't work.
}

type MessageFieldsProps = {
	errors: ContactErrors
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Sends me a message. If something goes wrong, everything the visitor wrote stays in the form.
 *
 * @param props - My email, in case the form doesn't work
 * @returns The form, or a thank you once the message is sent
 */
export function ContactForm({ email }: ContactFormProps) {
	const { errors, form, reset, send, status } = useContactForm()
	if (status === FormStatus.sent) return <SentNote onReset={reset} />

	const isSending = status === FormStatus.sending
	const buttonText = isSending ? "Sending…" : "Send message"

	return (
		<form action={contactAddress} className={styles.form} method="post" noValidate onSubmit={send} ref={form}>
			<MessageFields errors={errors} />
			<Trap />
			<div className={styles.actions}>
				<Button aria-disabled={isSending} type="submit">{buttonText}</Button>
				<p role="alert">
					{status === FormStatus.failed && (
						<>
							Your message couldn’t be sent. It’s still here, so you can try again, or write to me
							at <TextLink href={`mailto:${email}`}>{email}</TextLink>.
						</>
					)}
				</p>
			</div>
		</form>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - What's wrong with each part of the message
 * @returns The text boxes
 */
function MessageFields({ errors }: MessageFieldsProps) {
	return (
		<>
			<Field
				autoComplete="name"
				error={errors.name}
				isRequired
				label="Name"
				maxLength={messageLimits.name}
				name="name"
			/>
			<Field
				autoComplete="email"
				error={errors.email}
				isRequired
				label="Email"
				maxLength={messageLimits.email}
				name="email"
				type="email"
			/>
			<Field
				error={errors.message}
				isMultiline
				isRequired
				label="Message"
				maxLength={messageLimits.message}
				name="message"
			/>
		</>
	)
}

/**
 * A text box that visitors can't see. Only programs that send spam fill it in.
 *
 * @returns The text box
 */
function Trap() {
	return (
		<div aria-hidden="true" className={styles.trap}>
			<label>
				Leave this empty
				<input autoComplete="off" name="website" tabIndex={-1} type="text" />
			</label>
		</div>
	)
}
