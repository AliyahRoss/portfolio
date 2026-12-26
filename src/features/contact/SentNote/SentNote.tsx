// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect, useRef } from "react"
import { Button } from "@/components/core/Button/Button"
import { ButtonVariant } from "@/components/core/Button/buttonLook"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import styles from "./SentNote.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type SentNoteProps = {
	onReset: () => void
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Thanks the visitor after a message is sent. It takes the focus, because the button they pressed is gone.
 *
 * @param props - What to do when the visitor wants to write again
 * @returns The note
 */
export function SentNote({ onReset }: SentNoteProps) {
	const note = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (note.current) note.current.focus()
	}, [])

	return (
		<div className={styles.note} ref={note} role="status" tabIndex={-1}>
			<Heading level={2} size={HeadingSize.section}>Message sent</Heading>
			<p>Thank you! I’ll write back to you by email.</p>
			<Button onClick={onReset} variant={ButtonVariant.secondary}>Write another</Button>
		</div>
	)
}
