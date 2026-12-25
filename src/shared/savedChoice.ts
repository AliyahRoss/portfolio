// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Reads something the visitor chose during an earlier visit.
 *
 * @param key - The name of the choice
 * @returns The choice, or null if there is none or the browser blocks storage
 */
export function readChoice(key: string) {
	try {
		return localStorage.getItem(key)
	} catch {
		return null
	}
}

/**
 * Remembers something the visitor chose. Some browsers block storage. Then the choice still works, but only until the
 * page closes.
 *
 * @param key - The name of the choice
 * @param choice - What they chose
 */
export function saveChoice(key: string, choice: string) {
	try {
		localStorage.setItem(key, choice)
	} catch {
		// Nothing to do
	}
}
