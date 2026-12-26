// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { findEgg, type EggName } from "@/features/easterEggs/eggs/eggs"
import styles from "./EggSpot.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type EggSpotProps = {
	children: ReactNode
	label?: string // What screen readers say when there are no words inside.
	name: EggName
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Something small to click that hides a surprise. It isn't on the page when the surprise is turned off.
 *
 * @param props - The surprise, and what it looks like
 * @returns The button
 */
export function EggSpot({ children, label, name }: EggSpotProps) {
	if (!findEgg(name)) return null
	return <button aria-label={label} className={styles.spot} data-egg={name} type="button">{children}</button>
}
