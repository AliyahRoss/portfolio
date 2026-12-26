// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { CatName } from "@/shared/cats/catName"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// What parts of the site can tell each other.
export enum Signal {
	boardPress = "boardPress", // One of the board's six buttons was pressed.
	catCall = "catCall", // Someone calls the cats.
	catPet = "catPet" // The visitor petted a cat.
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// What comes with each signal.
type SignalDetails = {
	[Signal.boardPress]: number // The number of the button.
	[Signal.catCall]: null
	[Signal.catPet]: CatName // Which cat it was.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Listens to another part of the site, without having to know that part.
 *
 * @param name - What to listen for
 * @param onSignal - What to do when it happens
 * @param signal - Stops listening
 */
export function listenFor<Name extends Signal>(
	name: Name,
	onSignal: (detail: SignalDetails[Name]) => void,
	signal: AbortSignal
) {
	document.addEventListener(`site:${name}`, (event) => {
		if (event instanceof CustomEvent) onSignal(event.detail)
	}, { signal })
}

/**
 * @param name - What happened
 * @param detail - What comes with it
 */
export function sendSignal<Name extends Signal>(name: Name, detail: SignalDetails[Name]) {
	document.dispatchEvent(new CustomEvent(`site:${name}`, { detail }))
}
