"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useEffect } from "react"
import { Button } from "@/components/core/Button/Button"
import { restoreNap, toggleNap } from "@/shared/catNap"
import styles from "./NapButton.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Puts my cats to sleep or wakes them up. Both labels are in the page and CSS shows the right one.
 *
 * @returns The button
 */
export function NapButton() {
	useEffect(restoreNap, [])

	return (
		<Button onClick={toggleNap} size="small" variant="text">
			<span className={styles.toNap}>Let the kitties nap</span>
			<span className={styles.toWake}>Wake the kitties</span>
		</Button>
	)
}
