// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { joinNames } from "@/shared/helpers/classNames"
import styles from "./MenuScreen.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type MenuScreenProps = {
	children: ReactNode
	isSideExtra?: boolean // Whether a phone can leave out the card, so there's room for the picture.
	side: ReactNode // What goes into the card on the right.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A menu at the bottom of the picture, so the kitties still show.
 *
 * @param props - What's on the left and on the right
 * @returns The menu
 */
export function MenuScreen({ children, isSideExtra, side }: MenuScreenProps) {
	return (
		<div className={styles.screen}>
			<div className={styles.main}>{children}</div>
			<div className={joinNames(styles.card, isSideExtra && styles.extra)}>{side}</div>
		</div>
	)
}
