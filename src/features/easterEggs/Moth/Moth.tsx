// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { EggName } from "@/features/easterEggs/eggs/eggs"
import { EggSpot } from "@/features/easterEggs/EggSpot/EggSpot"
import styles from "./Moth.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A tiny moth, like the one that became the first computer bug. It flies off when someone catches it, and comes back.
 *
 * @returns The moth
 */
export function Moth() {
	return (
		<EggSpot label="A tiny moth" name={EggName.moth}>
			<svg aria-hidden="true" className={styles.moth} viewBox="0 0 40 30">
				<path
					className={styles.wings}
					d="M19 15C8 0 0 4 2 13c2 7 10 7 17 3-7 4-9 11-4 11 3-1 4-7 5-10 1 3 2 9 5 10 5 0 3-7-4-11 7 4 15 4 17-3 2-9-6-13-17 2Z"
				/>
				<path className={styles.body} d="M20 9v15M20 9l-4-5M20 9l4-5" />
			</svg>
		</EggSpot>
	)
}
