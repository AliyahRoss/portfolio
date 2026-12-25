"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useCallback, useState } from "react"
import { Button } from "@/components/core/Button/Button"
import { Toast } from "@/components/core/Toast/Toast"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A button that shows a toast, for the design system page.
 *
 * @returns The button and its toast
 */
export function ToastExample() {
	const [message, setMessage] = useState("")
	const _hide = useCallback(() => setMessage(""), [])
	const _show = () => setMessage("Test point 1: signal looks clean.")

	return (
		<>
			<Button onClick={_show} variant="secondary">Show a toast</Button>
			<Toast message={message} onClose={_hide} />
		</>
	)
}
