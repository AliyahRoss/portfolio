"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useCallback, useState } from "react"
import { Button } from "@/components/core/Button/Button"
import { ButtonVariant } from "@/components/core/Button/buttonLook"
import { Toast } from "@/components/core/Toast/Toast"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The button and its toast
 */
export function ToastExample() {
	const [message, setMessage] = useState("")
	const _hide = useCallback(() => setMessage(""), [])
	const _show = () => setMessage("This message leaves by itself.")

	return (
		<>
			<Button onClick={_show} variant={ButtonVariant.secondary}>Show a toast</Button>
			<Toast message={message} onClose={_hide} />
		</>
	)
}
