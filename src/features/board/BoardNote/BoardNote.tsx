// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { PartNote } from "@/features/board/parts/boardParts"
import styles from "./BoardNote.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type BoardNoteProps = {
	part: PartNote | null // Missing until the visitor clicks on something.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A few words about what the visitor clicked on. It has its own place under the board, so it never covers anything.
 *
 * @param props - The part
 * @returns The note
 */
export function BoardNote({ part }: BoardNoteProps) {
	const { name, text } = part || { name: "Try it", text: "Press a button, or click any part to see what it does. Drag to turn." }

	return (
		<div aria-live="polite" className={styles.note}>
			<p className={styles.name}>{name}</p>
			<p>{text}</p>
		</div>
	)
}
