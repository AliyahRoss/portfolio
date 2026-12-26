// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect, useRef, useState, type SubmitEvent } from "react"
import { checkMessage, readMessage } from "@/shared/requests/contactMessage"
import { FormStatus, type Progress } from "./formStatus"
import { postMessage } from "./postMessage"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const millisecondsPerSecond = 1000

const untouched: Progress = { errors: {}, status: FormStatus.writing }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Keeps track of the contact form: checks the message, sends it, and remembers how that went.
 *
 * @returns How far along the message is, the form to connect, and what to do when the visitor sends it or starts over
 */
export function useContactForm() {
	const [{ errors, status }, setProgress] = useState(untouched)
	const form = useRef<HTMLFormElement>(null)
	const openedAt = useRef(0)

	useEffect(() => {
		openedAt.current = performance.now()
	}, [])

	// Takes the visitor to the first text box that needs a change
	useEffect(() => {
		const invalid = form.current && form.current.querySelector<HTMLElement>("[aria-invalid='true']")
		if (status === FormStatus.invalid && invalid) invalid.focus()
	}, [errors, status])

	const _reset = () => setProgress(untouched)
	const _send = async (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (status === FormStatus.sending) return
		const entries = Object.fromEntries(new FormData(event.currentTarget))
		const message = readMessage(entries)
		const found = checkMessage(message)
		if (Object.keys(found).length) {
			setProgress({ errors: found, status: FormStatus.invalid })
			return
		}
		setProgress({ errors: {}, status: FormStatus.sending })
		const seconds = (performance.now() - openedAt.current) / millisecondsPerSecond
		setProgress(await postMessage({ ...message, seconds, website: String(entries.website) }))
	}

	return { errors, form, reset: _reset, send: _send, status }
}
