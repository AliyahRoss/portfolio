"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useCallback, useEffect, useState } from "react"
import { Toast } from "@/components/core/Toast/Toast"
import { watchEggs } from "@/features/easterEggs/eggs/watchEggs"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Shows a message when the visitor finds one of the surprises in eggs.ts.
 *
 * @returns The message, which is empty most of the time
 */
export function EasterEggs() {
	const [message, setMessage] = useState("")
	const _hide = useCallback(() => setMessage(""), [])

	useEffect(() => {
		const leaving = new AbortController()
		watchEggs(setMessage, leaving.signal)
		return () => leaving.abort()
	}, [])

	return <Toast message={message} onClose={_hide} />
}
