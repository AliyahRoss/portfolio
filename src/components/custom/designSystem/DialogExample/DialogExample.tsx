"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useState } from "react"
import { Button } from "@/components/core/Button/Button"
import { ButtonVariant } from "@/components/core/Button/buttonLook"
import { Dialog } from "@/components/core/Dialog/Dialog"
import styles from "./DialogExample.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns A button that opens a popup
 */
export function DialogExample() {
	const [isOpen, setIsOpen] = useState(false)

	return (
		<>
			<Button onClick={() => setIsOpen(true)} variant={ButtonVariant.secondary}>Open a popup</Button>
			{isOpen && (
				<Dialog label="Example" onClose={() => setIsOpen(false)}>
					<p className={styles.text}>A popup for something that needs the whole screen, like a game.</p>
				</Dialog>
			)}
		</>
	)
}
