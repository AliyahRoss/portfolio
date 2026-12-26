// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Says that a game has the page for itself.
 *
 * @returns What to call once it's gone
 */
export function coverPage() {
	const { dataset } = document.documentElement
	dataset.game = "on"
	return () => {
		delete dataset.game
	}
}

/**
 * @returns Whether a popup or a game covers the page, so nobody sees what moves behind it
 */
export function isCovered() {
	return Boolean(document.querySelector("dialog:modal, :root[data-game]"))
}
