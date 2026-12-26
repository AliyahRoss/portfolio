"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect, useRef, type ReactNode } from "react"
import { IconButton } from "@/components/core/IconButton/IconButton"
import styles from "./Dialog.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type DialogProps = {
	children: ReactNode
	isDark?: boolean // Whether it's always dark, whatever the theme is.
	label: string
	onClose: () => void
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A popup that covers most of the page. It opens as soon as it's on the page. The button in its corner and the Escape
 * key close it, and the browser then goes back to where the visitor was.
 *
 * @param props - What's inside, its name, and what to do once it's closed
 * @returns The popup
 */
export function Dialog({ children, isDark, label, onClose }: DialogProps) {
	const dialog = useRef<HTMLDialogElement>(null)

	useEffect(() => {
		const { current } = dialog
		if (current && !current.open) current.showModal()
	}, [])

	return (
		<dialog
			aria-label={label}
			className={styles.dialog}
			data-panel={isDark || undefined}
			onClose={onClose}
			ref={dialog}
		>
			{children}
			<form className={styles.corner} method="dialog">
				<IconButton label="Close" type="submit">
					<svg aria-hidden="true" className={styles.cross} viewBox="0 0 24 24">
						<path d="M6 6l12 12M18 6L6 18" />
					</svg>
				</IconButton>
			</form>
		</dialog>
	)
}
