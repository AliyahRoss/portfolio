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
	try {
		showNap(localStorage.getItem(storageKey) === "napping")
	} catch {
		// Some browsers block storage. The cats just start awake.
	}
}

/** Puts the cats to sleep or wakes them up, and remembers the choice. */
export function toggleNap() {
	const mood = isNapping() ? "awake" : "napping"
	showNap(mood === "napping")
	try {
		localStorage.setItem(storageKey, mood)
	} catch {
		// The cats still listen, it just isn't remembered.
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Marks the whole page, so both the cats and the button know.
 *
 * @param isAsleep - Whether the cats are napping
 */
function showNap(isAsleep: boolean) {
	const mood = isAsleep ? "napping" : "awake"
	document.documentElement.dataset.cats = mood
}
