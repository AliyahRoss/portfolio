"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useEffect, useRef, useState, type SubmitEvent } from "react"
import { Button } from "@/components/core/Button/Button"
import { Field } from "@/components/core/Field/Field"
import { TextLink } from "@/components/core/TextLink/TextLink"
import { checkMessage, messageLimits, readMessage } from "@/shared/contactMessage"
import styles from "./ContactForm.module.css"
import { postMessage, type Outcome } from "./postMessage"
import { SentNote } from "./SentNote"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const untouched: Progress = { errors: {}, status: "writing" }

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ContactFormProps = {
	/** Where to write if the form doesn't work. */
	email: string
}

type Progress = Omit<Outcome, "status"> & { status: Outcome["status"] | "sending" | "writing" }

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
	const [{ errors, status }, setProgress] = useState(untouched)
	const form = useRef<HTMLFormElement>(null)
	const openedAt = useRef(0)

	useEffect(() => {
		openedAt.current = performance.now()
	}, [])

	// Takes the visitor to the first text box that needs a change
	useEffect(() => {
		const invalid = form.current && form.current.querySelector<HTMLElement>("[aria-invalid='true']")
		if (status === "invalid" && invalid) invalid.focus()
	}, [errors, status])

	const _send = async (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (status === "sending") return
		const entries = Object.fromEntries(new FormData(event.currentTarget))
		const message = readMessage(entries)
		const found = checkMessage(message)
		if (Object.keys(found).length) {
			setProgress({ errors: found, status: "invalid" })
			return
		}
		setProgress({ errors: {}, status: "sending" })
		const seconds = (performance.now() - openedAt.current) / 1000
		setProgress(await postMessage({ ...message, seconds, website: String(entries.website) }))
	}

	if (status === "sent") return <SentNote onReset={() => setProgress(untouched)} />

	const buttonText = status === "sending" ? "Sending…" : "Send message"

	return (
		<form action="/api/contact" className={styles.form} method="post" noValidate onSubmit={_send} ref={form}>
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
			<div aria-hidden="true" className={styles.trap}>
				<label>
					Leave this empty
					<input autoComplete="off" name="website" tabIndex={-1} type="text" />
				</label>
			</div>
			<div className={styles.actions}>
				<Button aria-disabled={status === "sending"} type="submit">{buttonText}</Button>
				<p role="alert">
					{status === "failed" && (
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
