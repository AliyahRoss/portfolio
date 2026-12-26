"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect } from "react"
import { GameScreen } from "@/features/signalRun/screens/GameScreen/GameScreen"
import { coverPage } from "@/shared/browser/pageCover"
import { contentID } from "@/shared/site/navigation"
import styles from "./SignalRun.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type SignalRunProps = {
	onLeave?: () => void // What leaving does. Without it, leaving goes to the home page.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * The game as the main part of a page. It fills the screen below the menu.
 *
 * @param props - What to do when the player leaves
 * @returns The main part
 */
export function SignalRun({ onLeave }: SignalRunProps) {
	useEffect(coverPage, [])

	return (
		<main className={styles.page} data-panel id={contentID}>
			<GameScreen onLeave={onLeave} />
		</main>
	)
}
