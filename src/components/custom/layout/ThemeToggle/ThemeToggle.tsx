"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect } from "react"
import { Button } from "@/components/core/Button/Button"
import { ButtonSize, ButtonVariant } from "@/components/core/Button/buttonLook"
import { followSystemTheme, toggleTheme } from "@/shared/theme/theme"
import styles from "./ThemeToggle.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The lines around the sun.
const rays = "M12 1.8v2.8M12 19.4v2.8M1.8 12h2.8M19.4 12h2.8M4.8 4.8l2 2M17.2 17.2l2 2M4.8 19.2l2-2M17.2 6.8l2-2"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Switches between light and dark mode. The moon turns the lights off and the sun turns them on. Both are in
 * the page and CSS shows the right one, so the button is correct before any JavaScript runs.
 *
 * @returns The button
 */
export function ThemeToggle() {
	useEffect(followSystemTheme, [])

	return (
		<Button onClick={toggleTheme} size={ButtonSize.small} variant={ButtonVariant.tab}>
			<span className={styles.toDark}>
				<svg aria-hidden="true" className={styles.icon} viewBox="0 0 24 24">
					<path d="M20.5 14.2A8.8 8.8 0 0 1 9.8 3.5a8.8 8.8 0 1 0 10.7 10.7Z" fill="currentColor" />
				</svg>
				<span className={styles.label}>Dark mode</span>
			</span>
			<span className={styles.toLight}>
				<svg aria-hidden="true" className={styles.icon} viewBox="0 0 24 24">
					<circle cx="12" cy="12" fill="currentColor" r="4.6" />
					<path d={rays} />
				</svg>
				<span className={styles.label}>Light mode</span>
			</span>
		</Button>
	)
}
