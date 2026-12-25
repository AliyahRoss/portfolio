// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { readChoice, saveChoice } from "./savedChoice"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const storageKey = "cats"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Checks whether the visitor asked for quiet cats.
 *
 * @returns Whether the cats are napping
 */
export function isNapping() {
	return document.documentElement.dataset.cats === "napping"
}

/** Puts the cats back to sleep if they were napping during the last visit. */
export function restoreNap() {
	const mood = readChoice(storageKey) || "awake"
	document.documentElement.dataset.cats = mood
}

/** Puts the cats to sleep or wakes them up, and remembers the choice. */
export function toggleNap() {
	const mood = isNapping() ? "awake" : "napping"
	document.documentElement.dataset.cats = mood
	saveChoice(storageKey, mood)
}
