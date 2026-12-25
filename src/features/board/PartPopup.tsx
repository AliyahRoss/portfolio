// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { CSSProperties } from "react"
import { joinNames } from "@/shared/classNames"
import styles from "./PartPopup.module.css"
import type { PartNote } from "./startBoard"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type PartPopupProps = {
	onClose: () => void
	part: PartNote
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A few words about a part of the board, next to that part.
 *
 * @param props - The part, and what to do when the visitor closes it
 * @returns The popup
 */
export function PartPopup({ onClose, part: { name, text, x, y } }: PartPopupProps) {
	const side = y > 0.5 ? styles.above : styles.below
	const place = { "--x": `${x * 100}%`, "--y": `${y * 100}%` }

	return (
		<div className={joinNames(styles.popup, side)} style={place as CSSProperties}>
			<p className={styles.name}>{name}</p>
			<p>{text}</p>
			<button aria-label="Close" className={styles.close} onClick={onClose} type="button">×</button>
		</div>
	)
}
