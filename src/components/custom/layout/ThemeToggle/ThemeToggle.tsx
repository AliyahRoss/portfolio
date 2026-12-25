"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useEffect } from "react"
import { Button } from "@/components/core/Button/Button"
import { followSystemTheme, toggleTheme } from "@/shared/theme"
import styles from "./ThemeToggle.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Switches between light and dark mode. Both labels are in the page and CSS shows the right one,
 * so the button is correct before any JavaScript runs.
 *
 * @returns The button
 */
export function ThemeToggle() {
	useEffect(followSystemTheme, [])

	return (
		<Button onClick={toggleTheme} size="small" variant="secondary">
			<span className={styles.toDark}>Dark mode</span>
			<span className={styles.toLight}>Light mode</span>
		</Button>
	)
}
